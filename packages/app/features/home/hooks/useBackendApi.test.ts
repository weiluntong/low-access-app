import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import type { UserInfo } from 'app'
import { useBackendApi } from './useBackendApi'
import { checkBackendHealthRaw, validateTokenRaw } from '../utils/backend-api'

vi.mock('../utils/backend-api', () => ({
	checkBackendHealthRaw: vi.fn(),
	validateTokenRaw: vi.fn(),
}))

const healthRaw = vi.mocked(checkBackendHealthRaw)
const validateRaw = vi.mocked(validateTokenRaw)

const backendUser = {
	id: 'u_1',
	email: 'a@b.com',
	name: 'Test User',
	status: 'approved',
}

beforeEach(() => {
	vi.clearAllMocks()
	vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
	vi.useRealTimers()
})

/** Trips the circuit breaker by putting one failing call through it. */
const openBreaker = async (api: ReturnType<typeof useBackendApi>) => {
	await act(async () => {
		await api
			.safeApiCall(() => Promise.reject(new Error('down')))
			.catch(() => {})
	})
}

describe('safeApiCall', () => {
	it('runs the call while the backend is healthy', async () => {
		const { result } = renderHook(() => useBackendApi())
		const apiCall = vi.fn().mockResolvedValue('ok')

		await act(async () => {
			await expect(result.current.safeApiCall(apiCall)).resolves.toBe('ok')
		})
		expect(apiCall).toHaveBeenCalled()
	})

	it('marks the backend unhealthy when a call fails', async () => {
		const { result } = renderHook(() => useBackendApi())

		expect(result.current.isBackendHealthy).toBe(true)
		await openBreaker(result.current)

		expect(result.current.isBackendHealthy).toBe(false)
		expect(result.current.connectionError).not.toBeNull()
	})

	it('fails fast without touching the network once the breaker is open', async () => {
		const { result } = renderHook(() => useBackendApi())
		await openBreaker(result.current)

		const apiCall = vi.fn().mockResolvedValue('ok')
		await act(async () => {
			await expect(result.current.safeApiCall(apiCall)).rejects.toThrow()
		})

		// The point of a circuit breaker: the call is never attempted.
		expect(apiCall).not.toHaveBeenCalled()
	})

	it('skipHealthCheck bypasses an open breaker', async () => {
		const { result } = renderHook(() => useBackendApi())
		await openBreaker(result.current)

		const apiCall = vi.fn().mockResolvedValue('ok')
		await act(async () => {
			await result.current.safeApiCall(apiCall, true)
		})

		expect(apiCall).toHaveBeenCalled()
	})
})

describe('checkBackendHealth', () => {
	it('caches a healthy result rather than probing on every call', async () => {
		healthRaw.mockResolvedValue(true)
		const { result } = renderHook(() => useBackendApi())

		await act(async () => {
			await result.current.checkBackendHealth()
		})
		await act(async () => {
			await result.current.checkBackendHealth()
		})

		expect(healthRaw).toHaveBeenCalledTimes(1)
	})

	it('probes again once the cache window has passed', async () => {
		vi.useFakeTimers()
		healthRaw.mockResolvedValue(true)
		const { result } = renderHook(() => useBackendApi())

		await act(async () => {
			await result.current.checkBackendHealth()
		})
		await act(async () => {
			vi.advanceTimersByTime(30_000)
			await result.current.checkBackendHealth()
		})

		expect(healthRaw).toHaveBeenCalledTimes(2)
	})

	it('reports unhealthy and explains why when the probe throws', async () => {
		healthRaw.mockRejectedValue(new Error('boom'))
		const { result } = renderHook(() => useBackendApi())

		await act(async () => {
			await expect(result.current.checkBackendHealth()).resolves.toBe(false)
		})

		expect(result.current.isBackendHealthy).toBe(false)
		expect(result.current.connectionError).toBeTruthy()
	})

	it('explains itself when the probe reports unhealthy without throwing', async () => {
		healthRaw.mockResolvedValue(false)
		const { result } = renderHook(() => useBackendApi())

		await act(async () => {
			await expect(result.current.checkBackendHealth()).resolves.toBe(false)
		})

		// A reachable server reporting unhealthy takes the try path; the test above
		// takes the catch. Same outcome, different branch setting the message.
		expect(result.current.isBackendHealthy).toBe(false)
		expect(result.current.connectionError).toBeTruthy()
	})

	it('distinguishes a timeout from a generic failure', async () => {
		const abort = new Error('Aborted')
		abort.name = 'AbortError'
		healthRaw.mockRejectedValue(abort)
		const { result } = renderHook(() => useBackendApi())

		await act(async () => {
			await result.current.checkBackendHealth()
		})
		const timeoutMessage = result.current.connectionError

		healthRaw.mockRejectedValue(new Error('boom'))
		const { result: other } = renderHook(() => useBackendApi())
		await act(async () => {
			await other.current.checkBackendHealth()
		})

		expect(timeoutMessage).not.toBe(other.current.connectionError)
	})
})

describe('validateTokenSilently', () => {
	it.each([true, false])('reports the backend verdict %s', async (success) => {
		validateRaw.mockResolvedValue({
			success,
			message: 'ok',
			user: backendUser,
		})
		const { result } = renderHook(() => useBackendApi())

		await act(async () => {
			await expect(result.current.validateTokenSilently('tok')).resolves.toBe(
				success,
			)
		})
	})

	it('returns false rather than throwing when the call fails', async () => {
		validateRaw.mockRejectedValue(new Error('network down'))
		const { result } = renderHook(() => useBackendApi())

		// useAuth's mount effect calls this inside a try whose catch clears persisted
		// auth, so a propagated error would sign the user out on a transient failure.
		await act(async () => {
			await expect(result.current.validateTokenSilently('tok')).resolves.toBe(
				false,
			)
		})
	})
})

describe('handleIdToken', () => {
	it('maps the backend user through when validation succeeds', async () => {
		healthRaw.mockResolvedValue(true)
		validateRaw.mockResolvedValue({
			success: true,
			message: 'ok',
			user: backendUser,
		})
		const { result } = renderHook(() => useBackendApi())

		const got: { user: UserInfo | null } = { user: null }
		await act(async () => {
			got.user = await result.current.handleIdToken('tok_123')
		})

		expect(got.user).toEqual({
			id: 'u_1',
			email: 'a@b.com',
			name: 'Test User',
			status: 'approved',
		})
	})

	it('defaults a missing status to pending rather than leaving it unset', async () => {
		healthRaw.mockResolvedValue(true)
		validateRaw.mockResolvedValue({
			success: true,
			message: 'ok',
			user: { ...backendUser, status: '' },
		})
		const { result } = renderHook(() => useBackendApi())

		const got: { user: UserInfo | null } = { user: null }
		await act(async () => {
			got.user = await result.current.handleIdToken('tok_123')
		})

		expect(got.user?.status).toBe('pending')
	})

	it('returns null without validating when the backend is unhealthy', async () => {
		healthRaw.mockResolvedValue(false)
		const { result } = renderHook(() => useBackendApi())

		const got: { user: UserInfo | null } = { user: null }
		await act(async () => {
			got.user = await result.current.handleIdToken('tok_123')
		})

		expect(got.user).toBeNull()
		expect(validateRaw).not.toHaveBeenCalled()
	})
})
