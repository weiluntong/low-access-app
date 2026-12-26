import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		environment: 'jsdom',
		setupFiles: ['./vitest.setup.ts'],
		coverage: {
			provider: 'v8',
			include: ['packages/**/*.{ts,tsx}', 'apps/expo/**/*.{ts,tsx}'],
			// Type-only files report 100% for having nothing to cover.
			exclude: ['**/*.d.ts', '**/index.ts', '**/index.tsx', '**/types.ts'],
		},
	},
})
