import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Async data-fetching helpers invoked from useEffect trigger set-state-in-effect
      // under eslint-plugin-react-hooks v7; surface as warnings while keeping strict
      // hooks/immutability/static-components rules as errors.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  {
    files: ["app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@/lib/api-client",
              message: "Route HTTP requests through @/features/*/api instead of importing api-client directly in app/.",
            },
            {
              name: "@/config/axios",
              message: "Route HTTP requests through @/features/*/api instead of importing axios directly in app/.",
            },
            {
              name: "axios",
              message: "Route HTTP requests through @/features/*/api and use getApiErrorMessage from @/types/api.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
