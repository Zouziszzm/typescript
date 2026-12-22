import nextConfig from "eslint-config-next";

const customConfig = [
  ...nextConfig,
  {
    settings: {
      next: {
        rootDir: ["apps/playground/"],
      },
    },
    rules: {
      "@next/next/no-html-link-for-pages": "off",
    },
  },
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      "**/dist/**",
      "apps/playground/lib/registry.generated.ts",
      "catalogue/**",
      "**/*.d.ts",
    ],
  },
];

export default customConfig;
