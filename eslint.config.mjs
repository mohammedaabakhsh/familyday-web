import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Deployment output, imported self-contained static tours and vendor UI.
  globalIgnores([
    ".next/**",
    ".sites-runtime/**",
    ".wrangler/**",
    "out/**",
    "dist/**",
    "dist-pages/**",
    "public/assets/site/visuals/**",
    "next-env.d.ts",
  ]),
  {
    files: ["app/**/*.tsx"],
    // Both entry points serve local, pre-compressed images. Pages has no Next image server.
    rules: { "@next/next/no-img-element": "off" },
  },
  {
    files: ["components/ui/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-unused-vars": "off",
      "react-hooks/purity": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);
