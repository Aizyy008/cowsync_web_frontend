// ESLint 9 flat config. Same rules as the old .eslintrc.json ("next/core-web-vitals"), which ESLint 9 no longer reads.
import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

const config = [
  { ignores: [".next/**", "node_modules/**", "out/**", "public/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals"),
];

export default config;
