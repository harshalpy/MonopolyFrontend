import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import perfectionist from "eslint-plugin-perfectionist";
import nextVitals from "eslint-config-next/core-web-vitals";
import { defineConfig, globalIgnores } from "eslint/config";

const singleLineComments = {
    meta: {
        type: "suggestion",
        docs: { description: "Allow only one-line comments placed above the code they explain" },
        schema: [],
        messages: {
            multiline:
                "Keep comments to one short line; extract or rename code instead of explaining it.",
            trailing: "Put the comment on its own line above the code it explains.",
        },
    },
    create(context) {
        const { sourceCode } = context;
        const isDirective = (comment) =>
            comment.value.startsWith("/") ||
            /^\s*(eslint|@ts-|prettier-ignore)/.test(comment.value);
        const isJsxOnly = (before, after, comment) =>
            before?.value === "{" &&
            after?.value === "}" &&
            before.loc.end.line === comment.loc.start.line &&
            after.loc.start.line === comment.loc.end.line;
        return {
            Program() {
                let previous;
                for (const comment of sourceCode.getAllComments()) {
                    if (isDirective(comment)) continue;
                    const before = sourceCode.getTokenBefore(comment, { includeComments: false });
                    const after = sourceCode.getTokenAfter(comment, { includeComments: false });
                    const stacked =
                        previous?.type === "Line" &&
                        comment.type === "Line" &&
                        comment.loc.start.line === previous.loc.end.line + 1;
                    if (comment.loc.start.line !== comment.loc.end.line || stacked) {
                        context.report({ loc: comment.loc, messageId: "multiline" });
                    } else if (
                        before?.loc.end.line === comment.loc.start.line &&
                        !isJsxOnly(before, after, comment)
                    ) {
                        context.report({ loc: comment.loc, messageId: "trailing" });
                    }
                    previous = comment;
                }
            },
        };
    },
};

const eslintConfig = defineConfig([
    ...nextVitals,
    ...nextTs,
    {
        rules: {
            "@typescript-eslint/no-unused-vars": [
                "error",
                {
                    argsIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                    caughtErrorsIgnorePattern: "^_",
                },
            ],
            "@typescript-eslint/consistent-type-imports": [
                "error",
                { fixStyle: "inline-type-imports" },
            ],
            "@typescript-eslint/no-explicit-any": "error",
            "no-console": ["error", { allow: ["warn", "error"] }],

            "complexity": ["error", 12],
            "max-depth": ["error", 4],
            "max-params": ["error", 4],
            "max-nested-callbacks": ["error", 4],
            "max-lines": ["error", { max: 500, skipBlankLines: true, skipComments: true }],
            "eqeqeq": ["error", "always", { null: "ignore" }],
            "no-param-reassign": "error",
            "no-else-return": ["error", { allowElseIf: false }],
            "object-shorthand": "error",
            "prefer-template": "error",

            "import/no-cycle": "error",
            "import/no-self-import": "error",
            "import/no-useless-path-segments": "error",
            "import/no-duplicates": "error",
        },
    },
    {
        files: ["src/{components,features,lib,services,schemas,types,hooks}/**/*.{ts,tsx}"],
        rules: { "import/no-default-export": "error" },
    },
    {
        files: [
            "src/{components,features,schemas,hooks,types}/**/*.{ts,tsx}",
            "src/lib/**/*.{ts,tsx}",
            "src/app/**/{error,global-error}.tsx",
        ],
        ignores: ["src/lib/env.ts", "src/lib/seo.ts"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    paths: [
                        {
                            name: "server-only",
                            message:
                                "UI and shared code can end up in the browser bundle; server-only code lives in src/services or src/app.",
                        },
                    ],
                    patterns: [
                        {
                            group: ["@/services", "@/services/*"],
                            message:
                                "Fetch in a page (src/app) and pass the data down, or call src/lib/api from the browser.",
                        },
                        {
                            group: ["@/lib/env", "@/lib/seo"],
                            message:
                                "These read server env; use them only from src/app or src/services.",
                        },
                        {
                            group: ["@/app", "@/app/*"],
                            message: "Routes depend on features, never the other way round.",
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ["tests/**/*.{ts,tsx}"],
        rules: { "max-lines": "off" },
    },
    {
        plugins: { perfectionist },
        rules: {
            "perfectionist/sort-imports": [
                "error",
                {
                    type: "line-length",
                    order: "asc",
                    fallbackSort: { type: "alphabetical", order: "asc" },
                    internalPattern: ["^@/.+"],
                    newlinesBetween: 0,
                    groups: [
                        "side-effect",
                        [
                            "type-builtin",
                            "value-builtin",
                            "type-external",
                            "value-external",
                            "type-internal",
                            "value-internal",
                            "type-parent",
                            "type-sibling",
                            "type-index",
                            "value-parent",
                            "value-sibling",
                            "value-index",
                        ],
                        "value-style",
                        "side-effect-style",
                        "unknown",
                    ],
                },
            ],
        },
    },
    {
        plugins: { local: { rules: { "single-line-comments": singleLineComments } } },
        rules: { "local/single-line-comments": "error" },
    },
    prettier,
    globalIgnores([
        ".next/**",
        "out/**",
        "build/**",
        "next-env.d.ts",
        "coverage/**",
        "playwright-report/**",
        "test-results/**",
        ".agents/**",
    ]),
]);

export default eslintConfig;
