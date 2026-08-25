import { afterEach, describe, expect, it, vi } from 'vitest'

// expo-auth-session pulls in expo-modules-core, which only loads under Metro.
vi.mock('expo-auth-session', () => ({
	ResponseType: { IdToken: 'id_token' },
}))

const { cleanOAuthCallbackFromUrl, parseOAuthCallback } = await import(
	'./oauth'
)

afterEach(() => {
	vi.unstubAllGlobals()
})

const withHash = (hash: string) => {
	vi.stubGlobal('window', { location: { hash, pathname: '/app' } })
}

describe('parseOAuthCallback', () => {
	it('is invalid when there is no window', () => {
		expect(parseOAuthCallback('state_abc')).toEqual({
			idToken: null,
			state: null,
			isValid: false,
		})
	})

	it('is invalid when the URL carries no fragment', () => {
		withHash('')

		expect(parseOAuthCallback('state_abc').isValid).toBe(false)
	})

	it('is valid when the token is present and the state matches', () => {
		withHash('#id_token=tok_123&state=state_abc')

		expect(parseOAuthCallback('state_abc')).toEqual({
			idToken: 'tok_123',
			state: 'state_abc',
			isValid: true,
		})
	})

	it('rejects a well-formed callback whose state does not match', () => {
		withHash('#id_token=tok_123&state=attacker_state')

		const result = parseOAuthCallback('state_abc')

		expect(result.idToken).toBe('tok_123')
		expect(result.isValid).toBe(false)
	})

	it('rejects a callback with a matching state but no token', () => {
		withHash('#state=state_abc')

		expect(parseOAuthCallback('state_abc').isValid).toBe(false)
	})

	it('rejects a callback with a token but no state', () => {
		withHash('#id_token=tok_123')

		expect(parseOAuthCallback('state_abc').isValid).toBe(false)
	})
})

describe('cleanOAuthCallbackFromUrl', () => {
	it('replaces the URL with the bare path, dropping the fragment', () => {
		const replaceState = vi.fn()
		vi.stubGlobal('window', {
			location: { hash: '#id_token=tok_123', pathname: '/app' },
			history: { replaceState },
		})
		vi.stubGlobal('document', { title: 'LOW Access' })

		cleanOAuthCallbackFromUrl()

		expect(replaceState).toHaveBeenCalledWith({}, 'LOW Access', '/app')
	})

	it('does nothing when there is no window', () => {
		expect(() => cleanOAuthCallbackFromUrl()).not.toThrow()
	})
})
