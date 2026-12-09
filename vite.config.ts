import solidV2 from "eslint-plugin-solid/configs/v2";
import { defineConfig } from "vite-plus";

const ignorePatterns = ["**/*.gen.*", "**/dist", "**/public"];

export default defineConfig({
	staged: { "*": "vp check --fix" },
	lint: {
		jsPlugins: ["eslint-plugin-solid"],
		settings: solidV2.settings,
		options: { typeAware: true, typeCheck: true },
		ignorePatterns,
		plugins: ["eslint", "import", "jsx-a11y", "oxc", "promise", "typescript", "unicorn"],
		categories: {
			correctness: "error",
			nursery: "warn",
			pedantic: "warn",
			perf: "warn",
			restriction: "warn",
			style: "warn",
			suspicious: "warn",
		},
		overrides: [
			{
				files: ["**/*.astro"],
				rules: {
					"unicorn/prefer-module": "off",
					"import/exports-last": "off",
					"import/group-exports": "off",
				},
			},
		],
		rules: {
			// Restriction
			"eslint/complexity": "off",
			"eslint/no-console": "off",
			"eslint/no-undefined": "off",
			"import/no-default-export": "off",
			"import/no-relative-parent-imports": "off",
			"import/unambiguous": "off",
			"oxc/no-async-await": "off",
			"oxc/no-optional-chaining": "off",
			"oxc/no-rest-spread-properties": "off",

			// Suspicious
			"import/no-unassigned-import": "off",
			"typescript/consistent-return": "off",

			// Pedantic
			"eslint/max-depth": "off",
			"eslint/max-lines-per-function": "off",
			"eslint/max-lines": "off",
			"eslint/max-params": "off",
			"eslint/no-inline-comments": "off",
			"eslint/require-await": "off",
			"import/max-dependencies": "off",
			"typescript/only-throw-error": "off",
			"typescript/strict-boolean-expressions": "off",
			"unicorn/prefer-top-level-await": "off",

			// Style
			"eslint/capitalized-comments": "off",
			"eslint/id-length": "off",
			"eslint/max-statements": "off",
			"eslint/no-continue": "off",
			"eslint/no-duplicate-imports": "off",
			"eslint/no-magic-numbers": "off",
			"eslint/no-nested-ternary": "off",
			"eslint/no-ternary": "off",
			"eslint/no-underscore-dangle": "off",
			"eslint/one-var": "off",
			"eslint/sort-imports": "off",
			"eslint/sort-keys": "off",
			"import/no-named-export": "off",
			"import/no-namespace": "off",
			"import/no-nodejs-modules": "off",
			"import/prefer-default-export": "off",
			"promise/prefer-await-to-callbacks": "off",
			"promise/prefer-await-to-then": "off",
			"typescript/prefer-optional-chain": "off",
			"typescript/return-await": ["warn", "in-try-catch"],
			"unicorn/max-nested-calls": "off",
			"unicorn/no-nested-ternary": "off",
			"unicorn/no-null": "off",

			// Nursery
			"eslint/no-undef": "off",
			"typescript/prefer-readonly-parameter-types": "off",
			"typescript/strict-void-return": "off",
		},
	},
	fmt: {
		objectWrap: "collapse",
		sortTailwindcss: { stylesheet: "apps/www/src/global.css" },
		sortImports: true,
		useTabs: true,
		ignorePatterns: [...ignorePatterns, "schema.json"],
	},
});
