/* eslint-env node */
require("@rushstack/eslint-patch/modern-module-resolution");

/** @type {import("eslint").Linter.Config} */
module.exports = {
	root: true,
	env: {
		browser: true,
		es2022: true,
		node: true,
	},
	// Règles de qualité uniquement : la mise en forme est gérée par Prettier.
	extends: ["eslint:recommended", "plugin:vue/vue3-essential"],
	parser: "vue-eslint-parser",
	parserOptions: {
		parser: "@typescript-eslint/parser",
		ecmaVersion: "latest",
		sourceType: "module",
	},
	overrides: [
		{
			files: ["*.ts", "*.vue"],
			rules: {
				// TypeScript (vue-tsc) vérifie déjà les identifiants non définis, types compris.
				"no-undef": "off",
				// Les variables inutilisées sont signalées par vue-tsc (noUnusedLocals / noUnusedParameters).
				"no-unused-vars": "off",
			},
		},
	],
	ignorePatterns: ["dist", "node_modules", "install_nvm.sh"],
};
