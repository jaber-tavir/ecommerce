import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
    rules: {
      // Only suppress the 'dynamic' unused variable warning
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^dynamic$" },
      ],

      // Only suppress unescaped single quote warning in JSX
      "react/no-unescaped-entities": "off",
      "@typescript-eslint/no-explicit-any": "off",
      // 👇 common ones people disable
      "react/react-in-jsx-scope": "off", // not needed in React 17+
      "react/display-name": "off", // useful for anonymous components
      "react-hooks/exhaustive-deps": "off", // disables deps checking in useEffect
      "no-console": "warn", // instead of error
      "prefer-const": "off"
    },
  },
];

export default eslintConfig;
