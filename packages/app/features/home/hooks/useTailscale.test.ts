import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useTailscale } from './useTailscale'

const show = vi.fn()

let breakerOpen = false
const safeApiCall = vi.fn(
	<T>(call: () => Promise<T>, skipHealthCheck = false): Promise<T> =>
		breakerOpen && !skipHealthCheck
			? Promise.reject(new Error('Backend unavailable'))
			: call(),
)

vi.mock('@tamagui/toast', () => ({
	useToastController: () => ({ show }),
}))

// Without this, vitest fails resolving react-native's Flow imports.
vi.mock('react-native', () => ({ Platform: { OS: 'web' } }))

vi.mock('./useBackendApi', () => ({
	useBackendApi: () => ({ safeApiCall }),
}))

const respondWith = (body: unknown, ok = true) =>
	vi
		.fn()
		.mockResolvedValue({ ok, status: ok ? 200 : 500, json: async () => body })

const generate = async (idToken: string | null = 'id_tok') => {
	const { result } = renderHook(() => useTailscale(idToken))
	await act(async () => {
		await result.current.generateTailscaleToken()
	})
	return result
}

beforeEach(() => {
	vi.clearAllMocks()
	breakerOpen = false
	vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('generateTailscaleToken', () => {
	it('does not reach the network without an id token', async () => {
		const fetchMock = respondWith({})
		vi.stubGlobal('fetch', fetchMock)

		await generate(null)

		expect(fetchMock).not.toHaveBeenCalled()
		expect(safeApiCall).not.toHaveBeenCalled()
		expect(show).toHaveBeenCalled()
	})

	it('stores the token the backend returns', async () => {
		vi.stubGlobal(
			'fetch',
			respondWith({ success: true, tailscale_token: 'tskey-abc' }),
		)

		const result = await generate()

		expect(result.current.tailscaleToken).toBe('tskey-abc')
	})

	it('sends the request through the circuit breaker', async () => {
		vi.stubGlobal(
			'fetch',
			respondWith({ success: true, tailscale_token: 'tskey-abc' }),
		)

		await generate()

		expect(safeApiCall).toHaveBeenCalled()
	})

	it('makes no request when the breaker has already tripped', async () => {
		breakerOpen = true
		const fetchMock = respondWith({
			success: true,
			tailscale_token: 'tskey-abc',
		})
		vi.stubGlobal('fetch', fetchMock)

		const result = await generate()

		expect(fetchMock).not.toHaveBeenCalled()
		expect(result.current.tailscaleToken).toBeNull()
		expect(show).toHaveBeenCalled()
	})

	it('rejects a token the backend did not bless, inside a 200', async () => {
		// Token present on purpose: without it, the other condition fails first.
		vi.stubGlobal(
			'fetch',
			respondWith({ success: false, tailscale_token: 'tskey-unblessed' }),
		)

		const result = await generate()

		expect(result.current.tailscaleToken).toBeNull()
		expect(show).toHaveBeenCalled()
	})

	it('rejects a token arriving with a failed HTTP status', async () => {
		// Token present on purpose: without it, the other condition fails first.
		vi.stubGlobal(
			'fetch',
			respondWith({ success: true, tailscale_token: 'tskey-from-500' }, false),
		)

		const result = await generate()

		expect(result.current.tailscaleToken).toBeNull()
		expect(show).toHaveBeenCalled()
	})

	it('re-enables the button after a failed generation', async () => {
		vi.stubGlobal('fetch', respondWith({}, false))

		const result = await generate()

		expect(result.current.isGeneratingToken).toBe(false)
	})
})

describe('copyTokenToClipboard', () => {
	const withClipboard = (writeText: ReturnType<typeof vi.fn>) =>
		vi.stubGlobal('navigator', { clipboard: { writeText } })

	it('does not touch the clipboard when there is no token', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined)
		withClipboard(writeText)
		const { result } = renderHook(() => useTailscale('id_tok'))

		await act(async () => {
			await result.current.copyTokenToClipboard()
		})

		expect(writeText).not.toHaveBeenCalled()
	})

	it('copies the token that was generated, not some other value', async () => {
		vi.stubGlobal(
			'fetch',
			respondWith({ success: true, tailscale_token: 'tskey-abc' }),
		)
		const { result } = renderHook(() => useTailscale('id_tok'))
		await act(async () => {
			await result.current.generateTailscaleToken()
		})

		const writeText = vi.fn().mockResolvedValue(undefined)
		withClipboard(writeText)
		await act(async () => {
			await result.current.copyTokenToClipboard()
		})

		expect(writeText).toHaveBeenCalledWith('tskey-abc')
	})

	it('falls back to execCommand when the clipboard write is rejected', async () => {
		vi.stubGlobal(
			'fetch',
			respondWith({ success: true, tailscale_token: 'tskey-abc' }),
		)
		const { result } = renderHook(() => useTailscale('id_tok'))
		await act(async () => {
			await result.current.generateTailscaleToken()
		})

		withClipboard(vi.fn().mockRejectedValue(new Error('denied')))
		const execCommand = vi.fn()
		Object.defineProperty(document, 'execCommand', {
			value: execCommand,
			configurable: true,
		})

		show.mockClear()
		await act(async () => {
			await result.current.copyTokenToClipboard()
		})

		expect(execCommand).toHaveBeenCalledWith('copy')
		expect(show).toHaveBeenCalled()
	})
})
