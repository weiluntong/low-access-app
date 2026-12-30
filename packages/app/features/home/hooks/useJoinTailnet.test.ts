import { describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useJoinTailnet } from './useJoinTailnet'

describe('useJoinTailnet', () => {
	it.each(['joined', 'not-installed', 'failed'] as const)(
		'reports %s',
		async (result) => {
			const join = vi.fn().mockResolvedValue(result)
			const { result: hook } = renderHook(() => useJoinTailnet(join))

			await act(() => hook.current.joinTailnet())

			expect(hook.current.joinStatus).toBe(result)
		},
	)

	it('reports failed when the join throws', async () => {
		const join = vi.fn().mockRejectedValue(new Error('boom'))
		const { result } = renderHook(() => useJoinTailnet(join))

		await act(() => result.current.joinTailnet())

		expect(result.current.joinStatus).toBe('failed')
	})
})
