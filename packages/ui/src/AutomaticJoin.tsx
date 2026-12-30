import { YStack, Paragraph, Button } from 'tamagui'
import type { JoinStatus } from 'app'
import { getStatusColors } from './utils/user-status'

export interface AutomaticJoinProps {
	joinStatus: JoinStatus
	onJoin: () => void
}

const messages: Record<JoinStatus, string> = {
	idle: 'Add this computer to the tailnet',
	joining: 'Joining the tailnet...',
	joined: '✅ This computer has joined the tailnet',
	'not-installed':
		'Tailscale was not found. Install it from tailscale.com/download, then try again.',
	failed: 'Could not join. Try again, or use the Manual tab.',
}

export const AutomaticJoin = ({ joinStatus, onJoin }: AutomaticJoinProps) => {
	// Only approved users get this far
	const colors = getStatusColors('approved')

	return (
		<YStack gap="$3">
			<Paragraph fontSize="$3" color={colors.accent}>
				{messages[joinStatus]}
			</Paragraph>

			<Button
				size="$4"
				theme="green"
				width="100%"
				onPress={onJoin}
				disabled={joinStatus === 'joining'}
			>
				{joinStatus === 'joining' ? '🔄 Joining...' : '🔗 Join tailnet'}
			</Button>
		</YStack>
	)
}
