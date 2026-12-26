// @vitest-environment node

import { afterEach, describe, expect, it, vi } from 'vitest'
import { detectPlatform } from './platform'

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('detectPlatform', () => {
	it('reports web when there is no window at all', () => {
		expect(detectPlatform()).toEqual({ isTauriApp: false })
	})

	it('reports web when a window exists without Tauri globals', () => {
		vi.stubGlobal('window', {})

		expect(detectPlatform()).toEqual({ isTauriApp: false })
	})

	it.each(['__TAURI__', '__TAURI_METADATA__', '__TAURI_INTERNALS__'])(
		'reports desktop when %s is present',
		(global) => {
			vi.stubGlobal('window', { [global]: {} })

			expect(detectPlatform()).toEqual({ isTauriApp: true })
		},
	)
})
