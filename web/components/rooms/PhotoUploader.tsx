"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { sealPhoto, startPhotoUpload } from "@/app/homes/[homeId]/rooms/[roomId]/actions";

type ItemState = "uploading" | "sealing" | "sealed" | "failed";
type Item = { key: string; name: string; state: ItemState; message?: string; file: File };

const ring =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";

const stateText: Record<ItemState, string> = {
  uploading: "Uploading…",
  sealing: "Sealing…",
  sealed: "Sealed",
  failed: "Didn't upload",
};

export function PhotoUploader({
  homeId,
  roomId,
  roomName,
  kind,
}: {
  homeId: string;
  roomId: string;
  roomName: string;
  kind: "move_in" | "move_out";
}) {
  const router = useRouter();
  const ids = useId();
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);
  const [shotLabel, setShotLabel] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const busy = items.some((i) => i.state === "uploading" || i.state === "sealing");

  const update = (key: string, patch: Partial<Item>) =>
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, ...patch } : i)));

  async function uploadOne(item: Item) {
    update(item.key, { state: "uploading", message: undefined });
    const start = await startPhotoUpload({
      homeId,
      roomId,
      kind,
      shotLabel,
      contentType: item.file.type,
      size: item.file.size,
    });
    if (!start.ok) return update(item.key, { state: "failed", message: start.error });

    const supabase = createClient();
    const { error } = await supabase.storage
      .from("photos")
      .uploadToSignedUrl(start.path, start.token, item.file, { contentType: item.file.type });
    if (error) return update(item.key, { state: "failed", message: "The upload was interrupted. Try again." });

    update(item.key, { state: "sealing" });
    const sealed = await sealPhoto(start.photoId);
    if (!sealed.ok) return update(item.key, { state: "failed", message: sealed.error });
    update(item.key, { state: "sealed" });
  }

  async function handleFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const fresh: Item[] = Array.from(list).map((file, i) => ({
      key: `${Date.now()}-${i}-${file.name}`,
      name: file.name || "Photo",
      state: "uploading",
      file,
    }));
    setItems((prev) => [...fresh, ...prev]);
    for (const item of fresh) await uploadOne(item);
    if (cameraRef.current) cameraRef.current.value = "";
    if (libraryRef.current) libraryRef.current.value = "";
    router.refresh();
  }

  async function retry(item: Item) {
    await uploadOne(item);
    router.refresh();
  }

  const done = items.filter((i) => i.state === "sealed").length;

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 md:p-6">
      <h2 className="text-lg font-bold text-ink md:text-xl">
        Add {kind === "move_in" ? "move-in" : "move-out"} photos
      </h2>
      <p className="mt-1 text-base text-ink-2">
        Photograph each wall, the floor, windows, fixtures and anything already damaged in the {roomName.toLowerCase()}.
      </p>

      <label htmlFor={`${ids}-label`} className="mt-4 mb-1.5 block text-sm font-semibold text-ink">
        What does this photo show? <span className="font-normal text-ink-2">(optional)</span>
      </label>
      <input
        id={`${ids}-label`}
        type="text"
        value={shotLabel}
        onChange={(e) => setShotLabel(e.target.value)}
        placeholder="North wall"
        maxLength={80}
        className={`min-h-11 w-full rounded-lg border border-border-strong bg-surface px-3 text-base text-ink placeholder:text-ink-2 ${ring}`}
      />
      <p className="mt-1 text-sm text-ink-2">Use the same words at move-out so the photos can be matched.</p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => cameraRef.current?.click()}
          disabled={busy}
          className={`min-h-11 rounded-lg bg-primary px-5 font-semibold text-white hover:bg-primary-hover disabled:opacity-60 ${ring}`}
        >
          Take a photo
        </button>
        <button
          type="button"
          onClick={() => libraryRef.current?.click()}
          disabled={busy}
          className={`min-h-11 rounded-lg border-2 border-primary bg-surface px-5 font-semibold text-primary hover:bg-primary-tint disabled:opacity-60 ${ring}`}
        >
          Choose from your photos
        </button>
      </div>
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <input
        ref={libraryRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <p role="status" aria-live="polite" className="mt-3 text-sm text-ink-2">
        {busy
          ? `Working on ${items.length - done} photo${items.length - done === 1 ? "" : "s"}…`
          : done > 0
            ? `${done} photo${done === 1 ? "" : "s"} sealed.`
            : ""}
      </p>

      {items.length > 0 && (
        <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
          {items.map((item) => (
            <li key={item.key} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
              <span className="min-w-0 truncate text-ink">{item.name}</span>
              <span
                className={`font-semibold ${
                  item.state === "sealed" ? "text-success" : item.state === "failed" ? "text-danger" : "text-ink-2"
                }`}
              >
                {item.state === "sealed" ? "✓ " : item.state === "failed" ? "! " : ""}
                {stateText[item.state]}
              </span>
              {item.state === "failed" && (
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-danger">{item.message}</span>
                  <button
                    type="button"
                    onClick={() => retry(item)}
                    className={`min-h-11 rounded-lg px-3 font-semibold text-primary underline ${ring}`}
                  >
                    Try again
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
