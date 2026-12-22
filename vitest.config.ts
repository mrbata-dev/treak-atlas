import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      // Unit tests read the content files, so they need no database.
      {
        find: "@/server/content",
        replacement: path("./tests/fixtures/content.ts"),
      },
      { find: "server-only", replacement: path("./tests/fixtures/empty.ts") },
      { find: "@", replacement: path("./src") },
    ],
  },
  test: { include: ["tests/unit/**/*.test.ts"] },
});
