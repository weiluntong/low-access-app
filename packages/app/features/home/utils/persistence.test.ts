import { beforeEach, describe, expect, it, vi } from 'vitest'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { UserInfo } from 'app'
import {
	clearPersistedAuth,
	loadPersistedAuth,
	savePersistedAuth,
} from './persistence'

vi.mock('@react-native-async-storage/async-storage', () => ({
	default: {
		getItem: vi.fn(),
		setItem: vi.fn(),
		removeItem: vi.fn(),
	},
}))

const storage = vi.mocked(AsyncStorage)
const USER_KEY = 'low_access_user'
const TOKEN_KEY = 'low_access_token'

const user: UserInfo = { id: 'u_1', email: 'a@b.com', name: 'Test User' }

beforeEach(() => {
	vi.clearAllMocks()
	// Failures here must surface, not be swallowed.
	vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('loadPersistedAuth', () => {
	it('returns the stored user and token when both are present', async () => {
		storage.getItem.mockImplementation(async (key) =>
			key === USER_KEY ? JSON.stringify(user) : 'tok_123',
		)

		await expect(loadPersistedAuth()).resolves.toEqual({
			user,
			token: 'tok_123',
		})
	})

	it('returns nulls when nothing is stored', async () => {
		storage.getItem.mockResolvedValue(null)

		await expect(loadPersistedAuth()).resolves.toEqual({
			user: null,
			token: null,
		})
	})

	it.each([
		['only a user', JSON.stringify(user), null],
		['only a token', null, 'tok_123'],
	])('returns nulls with %s', async (_label, storedUser, storedToken) => {
		storage.getItem.mockImplementation(async (key) =>
			key === USER_KEY ? storedUser : storedToken,
		)

		await expect(loadPersistedAuth()).resolves.toEqual({
			user: null,
			token: null,
		})
	})

	it('returns nulls and logs when the stored user is not valid JSON', async () => {
		storage.getItem.mockImplementation(async (key) =>
			key === USER_KEY ? '{ not json' : 'tok_123',
		)

		await expect(loadPersistedAuth()).resolves.toEqual({
			user: null,
			token: null,
		})
		expect(console.error).toHaveBeenCalled()
	})
})

describe('savePersistedAuth', () => {
	it('writes both keys', async () => {
		storage.setItem.mockResolvedValue(undefined)

		await savePersistedAuth(user, 'tok_123')

		expect(storage.setItem).toHaveBeenCalledWith(USER_KEY, JSON.stringify(user))
		expect(storage.setItem).toHaveBeenCalledWith(TOKEN_KEY, 'tok_123')
	})

	it('rethrows when the write fails', async () => {
		storage.setItem.mockRejectedValue(new Error('disk full'))

		await expect(savePersistedAuth(user, 'tok_123')).rejects.toThrow(
			'disk full',
		)
		expect(console.error).toHaveBeenCalled()
	})
})

describe('clearPersistedAuth', () => {
	it('removes both keys', async () => {
		storage.removeItem.mockResolvedValue(undefined)

		await clearPersistedAuth()

		expect(storage.removeItem).toHaveBeenCalledWith(USER_KEY)
		expect(storage.removeItem).toHaveBeenCalledWith(TOKEN_KEY)
	})

	it('rethrows when the removal fails', async () => {
		storage.removeItem.mockRejectedValue(new Error('locked'))

		await expect(clearPersistedAuth()).rejects.toThrow('locked')
		expect(console.error).toHaveBeenCalled()
	})
})
