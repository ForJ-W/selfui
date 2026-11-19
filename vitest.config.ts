import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    css: { include: [/embedded-scroll-area\.css/, /scrollbar-thumb\.css/] },
    setupFiles: ["./apps/lab/src/test-setup.ts"],
    include: ["apps/**/*.test.{ts,tsx}", "packages/**/*.test.{ts,tsx}"],
    clearMocks: true,
    // The p60 Termux executor is materially slower than the local workspace.
    testTimeout: 15_000,
    // Avoid Vitest's fork worker on Termux/Node 26, where exec argv is misread as paths.
    pool: "threads",
    // Bound jsdom contention on the shared P60; retain per-file isolation.
    maxWorkers: 2,
  },
});
