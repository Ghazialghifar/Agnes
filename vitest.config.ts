import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    projects: [
      {
        name: "unit",
        test: {
          include: ["**/*.test.{ts,tsx}"],
          exclude: ["**/node_modules/**", "**/e2e/**"],
          environment: "node",
          globals: true,
        },
        resolve: {
          alias: {
            "@": path.resolve(__dirname, "./"),
          },
        },
      },
    ],
  },
});
