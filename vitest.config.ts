import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./apps/lab/src/test-setup.ts"],
    include: ["apps/**/*.test.{ts,tsx}", "packages/**/*.test.{ts,tsx}"],
    clearMocks: true,
    // Avoid Vitest's fork worker on Termux/Node 26, where exec argv is misread as paths.
    pool: "threads",
  },
});
