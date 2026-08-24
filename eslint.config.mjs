import importPlugin from 'eslint-plugin-import'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'
import globals from 'globals'

export default [
	{
		ignores: [
			'**/node_modules/**',
			'**/dist/**',
			'**/.expo/**',
			'**/.tamagui/**',
			'**/target/**',
		],
	},
	{
		files: ['**/*.{ts,tsx}'],
		languageOptions: {
			parser: tseslint.parser,
			parserOptions: { ecmaFeatures: { jsx: true } },
			globals: { ...globals.browser, ...globals.node },
		},
		plugins: {
			import: importPlugin,
			'react-hooks': reactHooks,
		},
		settings: {
			// Required, and its absence fails silently: without it the plugin
			// cannot parse imported .ts files, so its export map comes back empty
			// and graph rules like no-cycle report nothing at all.
			'import/parsers': { '@typescript-eslint/parser': ['.ts', '.tsx'] },
			'import/resolver': { typescript: { project: './tsconfig.json' } },
		},
		rules: {
			'import/no-cycle': ['error', { ignoreExternal: true }],

			'react-hooks/rules-of-hooks': 'error',
			// warn until there are tests — fixing these changes when effects run
			'react-hooks/exhaustive-deps': 'warn',

			eqeqeq: 'error',
			'no-unreachable': 'error',
		},
	},
]
