import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AUTH_CONFIG } from '@low-access/config'
import { checkBackendHealthRaw, validateTokenRaw } from './backend-api'

const fetchMock = vi.fn()

beforeEach(() => {
	fetchMock.mockReset()
	vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
	vi.unstubAllGlobals()
})

const jsonResponse = (body: unknown, ok = true, status = 200) => ({
	ok,
	status,
	json: async () => body,
})

describe('validateTokenRaw', () => {
	it('sends the token as a bearer credential to the validate endpoint', async () => {
		fetchMock.mockResolvedValue(jsonResponse({ success: true, message: 'ok' }))

		await validateTokenRaw('tok_123')

		expect(fetchMock).toHaveBeenCalledWith(
			`${AUTH_CONFIG.backendUrl}/auth/validate`,
			{
				method: 'GET',
				headers: { Authorization: 'Bearer tok_123' },
			},
		)
	})

	it('returns the parsed body on success', async () => {
		const body = {
			success: true,
			message: 'ok',
			user: {
				id: 'u_1',
				name: 'Test',
				email: 'a@b.com',
				status: 'approved',
			},
		}
		fetchMock.mockResolvedValue(jsonResponse(body))

		await expect(validateTokenRaw('tok_123')).resolves.toEqual(body)
	})

	it.each([401, 403, 500])(
		'throws with the status when the backend answers %i',
		async (status) => {
			fetchMock.mockResolvedValue(jsonResponse(null, false, status))

			await expect(validateTokenRaw('tok_123')).rejects.toThrow(String(status))
		},
	)

	it('propagates a network failure rather than swallowing it', async () => {
		fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

		await expect(validateTokenRaw('tok_123')).rejects.toThrow('Failed to fetch')
	})
})

describe('checkBackendHealthRaw', () => {
	it('reports healthy when the root endpoint answers ok', async () => {
		fetchMock.mockResolvedValue(jsonResponse(null, true))

		await expect(checkBackendHealthRaw()).resolves.toBe(true)
	})

	it('reports unhealthy when the root endpoint answers non-ok', async () => {
		fetchMock.mockResolvedValue(jsonResponse(null, false, 503))

		await expect(checkBackendHealthRaw()).resolves.toBe(false)
	})

	it('probes the root endpoint', async () => {
		fetchMock.mockResolvedValue(jsonResponse(null, true))

		await checkBackendHealthRaw()

		expect(fetchMock.mock.calls[0][0]).toBe(`${AUTH_CONFIG.backendUrl}/`)
	})

	it('aborts the probe once the timeout elapses', async () => {
		vi.useFakeTimers()
		let signal: AbortSignal | undefined

		fetchMock.mockImplementation((_url: string, init: RequestInit) => {
			signal = init.signal ?? undefined
			return new Promise((_resolve, reject) => {
				init.signal?.addEventListener('abort', () =>
					reject(new DOMException('Aborted', 'AbortError')),
				)
			})
		})

		// Order matters: the promise rejects while the clock is advancing, so the
		// handler has to exist before that happens. Assert after and the gap is
		// an unhandled rejection, reported as an error beside a passing test.
		const probe = checkBackendHealthRaw()
		const rejected = expect(probe).rejects.toThrow('Aborted')
		await vi.advanceTimersByTimeAsync(5000)

		await rejected
		expect(signal?.aborted).toBe(true)

		vi.useRealTimers()
	})

	it('propagates the abort rather than reporting unhealthy', async () => {
		fetchMock.mockRejectedValue(new DOMException('Aborted', 'AbortError'))

		await expect(checkBackendHealthRaw()).rejects.toThrow('Aborted')
	})
})
