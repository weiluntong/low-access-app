export interface UserInfo {
	id: string
	email: string
	name: string
	status?: string
	picture?: string
}

export type JoinStatus =
	| 'idle'
	| 'joining'
	| 'joined'
	| 'not-installed'
	| 'failed'
