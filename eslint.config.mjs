import { defineConfig } from "eslint/config";
import js from "@eslint/js";
import typescriptEslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import prettierConfig from "eslint-config-prettier/flat";
import prettier from "eslint-plugin-prettier";

export default defineConfig([
    js.configs.recommended,
    ...typescriptEslint.configs["flat/recommended"],
    prettierConfig,
    {
        files: ["**/*.ts"],
        plugins: { prettier },
        languageOptions: { parser: tsParser },
        rules: { "@typescript-eslint/no-inferrable-types": 0, "prettier/prettier": 2 },
    },
]);
