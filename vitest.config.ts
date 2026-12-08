import path from "node:path";
import { defineConfig } from "vitest/config";

// Testes unitários do motor de regras (src/lib/solando). Os testes de navegador
// ficam em e2e/ e rodam com Playwright.
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
  },
});
