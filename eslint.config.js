import js from "@eslint/js";
import pluginVue from "eslint-plugin-vue";
import globals from "globals";
import tseslint from "typescript-eslint";

// Règles de qualité uniquement : la mise en forme est gérée par Prettier.
export default [
	{
		ignores: ["dist/", "node_modules/", "install_nvm.sh"],
	},
	js.configs.recommended,
	...pluginVue.configs["flat/essential"],
	{
		languageOptions: {
			ecmaVersion: "latest",
			sourceType: "module",
			globals: {
				...globals.browser,
				...globals.node,
			},
			parserOptions: {
				parser: tseslint.parser,
			},
		},
	},
	{
		files: ["**/*.ts"],
		languageOptions: {
			parser: tseslint.parser,
		},
	},
	{
		files: ["**/*.ts", "**/*.vue"],
		rules: {
			// TypeScript (vue-tsc) vérifie déjà les identifiants non définis, types compris.
			"no-undef": "off",
			// Les variables inutilisées sont signalées par vue-tsc (noUnusedLocals / noUnusedParameters).
			"no-unused-vars": "off",
		},
	},
];
