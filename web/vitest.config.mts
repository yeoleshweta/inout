import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // The same "@/..." import shortcut that tsconfig.json gives Next.js.
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
});
