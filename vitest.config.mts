import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: { "@": fromRoot("./src"), "server-only": fromRoot("./tests/stubs/server-only.ts") },
    },
    test: {
        // forks keep process.env isolated; vmThreads shares it and races stubEnv + loadEnv().
        pool: "forks",
        environment: "jsdom",
        include: ["tests/**/*.test.{ts,tsx}"],
        exclude: ["tests/e2e/**", "**/node_modules/**"],
        setupFiles: ["./tests/setup.ts"],
        restoreMocks: true,
        unstubEnvs: true,
        unstubGlobals: true,
    },
});
