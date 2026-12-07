import "server-only";

/** Change this whenever the prompt or schema changes, so old and new results can be told apart. */
export const PROMPT_VERSION = "v1";
/** Set AI_MODEL in .env.local to try another vision model without editing code. */
export const MODEL = process.env.AI_MODEL ?? "gpt-6.2-sol";

const CATEGORIES = [
  "stain",
  "scratch_or_scuff",
  "hole_or_dent",
  "crack_or_break",
  "missing_item",
  "dirt_or_cleanliness",
  "other",
] as const;
const SEVERITIES = ["minor", "moderate", "major"] as const;
const CONFIDENCES = ["low", "medium", "high"] as const;

export type Finding = {
  location: string;
  whatChanged: string;
  category: (typeof CATEGORIES)[number];
  severity: (typeof SEVERITIES)[number];
  confidence: (typeof CONFIDENCES)[number];
  confidenceReason: string;
  mayBeNormalWear: boolean;
};
export type CompareResult = { comparable: boolean; notComparableReason: string | null; findings: Finding[] };

const INSTRUCTIONS = `You compare two photos of the same spot in a rented home. Image 1 was taken at move-in. Image 2 was taken at move-out.
List visible physical differences that could matter in a security-deposit review.

Rules:
- Report only differences you can see. Never guess about anything outside the frame.
- Ignore differences caused by lighting, exposure, white balance, camera angle, zoom, shadows or reflections.
- Ignore belongings that can be moved (furniture, rugs, decor, food, clothes, small items), unless something attached to the home is missing or damaged.
- If the photos do not show the same area, or either is too dark or blurry to compare, set comparable to false and explain briefly in notComparableReason.
- If you see no relevant differences, return an empty findings list. An empty list is a good answer.
- severity describes only how large and visible the change is. It says nothing about cost or responsibility.
- Set mayBeNormalWear to true when the change looks like ordinary ageing, such as light fading or small marks.
- Never mention money, deposits, laws, fault or blame.
- Report at most 8 findings, most visible first. Write location and whatChanged in plain, short English.`;

// Strict structured output: every property required, nothing extra allowed.
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["comparable", "notComparableReason", "findings"],
  properties: {
    comparable: { type: "boolean" },
    notComparableReason: { type: ["string", "null"] },
    findings: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["location", "whatChanged", "category", "severity", "confidence", "confidenceReason", "mayBeNormalWear"],
        properties: {
          location: { type: "string" },
          whatChanged: { type: "string" },
          category: { type: "string", enum: CATEGORIES },
          severity: { type: "string", enum: SEVERITIES },
          confidence: { type: "string", enum: CONFIDENCES },
          confidenceReason: { type: "string" },
          mayBeNormalWear: { type: "boolean" },
        },
      },
    },
  },
} as const;

/** Never trust model output: check every field ourselves before it touches the database. */
function validate(raw: unknown): CompareResult {
  const fail = (why: string): never => {
    throw new Error(`Model reply failed validation: ${why}`);
  };
  if (typeof raw !== "object" || raw === null) fail("not an object");
  const r = raw as Record<string, unknown>;
  if (typeof r.comparable !== "boolean") fail("comparable");
  if (r.notComparableReason !== null && typeof r.notComparableReason !== "string") fail("notComparableReason");
  if (!Array.isArray(r.findings)) fail("findings");
  const findings = (r.findings as unknown[]).slice(0, 8).map((f, i) => {
    const x = f as Record<string, unknown>;
    const str = (k: string, max: number) => {
      if (typeof x[k] !== "string" || !(x[k] as string).trim()) fail(`findings[${i}].${k}`);
      return (x[k] as string).trim().slice(0, max);
    };
    const oneOf = <T extends readonly string[]>(k: string, allowed: T) => {
      if (!allowed.includes(x[k] as string)) fail(`findings[${i}].${k}`);
      return x[k] as T[number];
    };
    if (typeof x.mayBeNormalWear !== "boolean") fail(`findings[${i}].mayBeNormalWear`);
    return {
      location: str("location", 200),
      whatChanged: str("whatChanged", 400),
      category: oneOf("category", CATEGORIES),
      severity: oneOf("severity", SEVERITIES),
      confidence: oneOf("confidence", CONFIDENCES),
      confidenceReason: str("confidenceReason", 300),
      mayBeNormalWear: x.mayBeNormalWear as boolean,
    };
  });
  return {
    comparable: r.comparable as boolean,
    notComparableReason: (r.notComparableReason as string | null)?.slice(0, 300) ?? null,
    findings: r.comparable ? findings : [],
  };
}

const dataUrl = (bytes: Buffer, contentType: string) => `data:${contentType};base64,${bytes.toString("base64")}`;

/** Sends one move-in and one move-out photo to the vision model and returns validated findings. */
export async function comparePhotos(
  before: { bytes: Buffer; contentType: string },
  after: { bytes: Buffer; contentType: string },
): Promise<CompareResult> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set");

  const body = {
    model: MODEL,
    instructions: INSTRUCTIONS,
    input: [
      {
        role: "user",
        content: [
          { type: "input_text", text: "Image 1: move-in." },
          { type: "input_image", image_url: dataUrl(before.bytes, before.contentType), detail: "high" },
          { type: "input_text", text: "Image 2: move-out." },
          { type: "input_image", image_url: dataUrl(after.bytes, after.contentType), detail: "high" },
        ],
      },
    ],
    text: { format: { type: "json_schema", name: "photo_comparison", strict: true, schema: SCHEMA } },
    store: false,
  };

  let lastError = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      lastError = `HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`;
      if (res.status >= 500 || res.status === 429) continue; // worth one retry
      break;
    }
    const json = (await res.json()) as { output?: { type: string; content?: { type: string; text?: string }[] }[] };
    const text = (json.output ?? [])
      .filter((o) => o.type === "message")
      .flatMap((o) => o.content ?? [])
      .filter((c) => c.type === "output_text")
      .map((c) => c.text ?? "")
      .join("");
    try {
      return validate(JSON.parse(text));
    } catch (e) {
      lastError = e instanceof Error ? e.message : "unreadable reply";
    }
  }
  throw new Error(`Comparison failed. ${lastError}`);
}
