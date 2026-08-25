import { describe, expect, it } from 'vitest'
import { getStatusColors, getStatusMessage } from './user-status'

const UNKNOWN = [undefined, '', 'APPROVED']

describe('getStatusMessage', () => {
	it.each([
		['approved', 'Access Approved'],
		['denied', 'Access Denied'],
		['pending', 'Pending Approval'],
	])('reports %s as "%s"', (status, title) => {
		expect(getStatusMessage(status).title).toBe(title)
	})

	it.each(UNKNOWN)('falls back to pending for %o', (status) => {
		expect(getStatusMessage(status)).toEqual(getStatusMessage('pending'))
	})
})

describe('getStatusColors', () => {
	it.each(UNKNOWN)('falls back to pending for %o', (status) => {
		expect(getStatusColors(status)).toEqual(getStatusColors('pending'))
	})
})
