import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Server-only modules: database, session, disk storage, env. Type-only imports stay allowed.
const SERVER_ONLY_IMPORTS = [
  { name: "@/lib/prisma", message: "Prisma is server-only; load data in a page or action." },
  { name: "@/lib/auth", message: "Auth options are server-only." },
  { name: "@/lib/access", message: "Session lookups are server-only." },
  { name: "@/lib/storage", message: "Disk storage is server-only." },
  { name: "@/lib/physician-site", message: "Physician reads are server-only." },
  { name: "@/lib/env", message: "Server env is server-only." },
];
const SERVER_ONLY_PATTERNS = [
  { group: ["**/generated/prisma/*"], allowTypeImports: true, message: "Import Prisma types with `import type` only." },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Feature UI may be client components: no server-only modules.
    files: ["src/components/site/**/*.{ts,tsx}", "src/components/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: SERVER_ONLY_IMPORTS.map((entry) => ({ ...entry, allowTypeImports: true })),
          patterns: SERVER_ONLY_PATTERNS,
        },
      ],
    },
  },
  {
    // Shared primitives also stay free of server actions.
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: SERVER_ONLY_IMPORTS.map((entry) => ({ ...entry, allowTypeImports: true })),
          patterns: [
            ...SERVER_ONLY_PATTERNS,
            { group: ["@/lib/actions/*", "!@/lib/actions/state"], message: "UI primitives do not call server actions." },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored agent skill scripts, not application code.
    ".agents/**",
    ".claude/**",
  ]),
]);

export default eslintConfig;
