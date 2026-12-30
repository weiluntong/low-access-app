import { useState } from 'react'
import type { JoinStatus } from '../../../types'

type JoinResult = Extract<JoinStatus, 'joined' | 'not-installed' | 'failed'>

// Stand-in until the Rust join_tailnet command exists. Change the result to
// see the other states on screen.
const fakeJoin = () =>
	new Promise<JoinResult>((resolve) =>
		setTimeout(() => resolve('joined'), 1000),
	)

export const useJoinTailnet = (join: () => Promise<JoinResult> = fakeJoin) => {
	const [joinStatus, setJoinStatus] = useState<JoinStatus>('idle')

	const joinTailnet = async () => {
		setJoinStatus('joining')
		try {
			setJoinStatus(await join())
		} catch {
			setJoinStatus('failed')
		}
	}

	return { joinStatus, joinTailnet }
}
