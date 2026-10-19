import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: { "@": fromRoot("./src") },
    },
    test: {
        environment: "jsdom",
        include: ["tests/**/*.test.{ts,tsx}"],
        exclude: ["tests/e2e/**", "**/node_modules/**"],
        setupFiles: ["./tests/setup.ts"],
        restoreMocks: true,
        unstubEnvs: true,
        unstubGlobals: true,
    },
});
