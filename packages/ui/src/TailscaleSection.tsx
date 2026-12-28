import { YStack, Text } from 'tamagui'
import { ManualJoin, type ManualJoinProps } from './ManualJoin'
import { getStatusColors } from './utils/user-status'

export const TailscaleSection = (props: ManualJoinProps) => {
	const colors = getStatusColors('approved')

	return (
		<YStack gap="$2">
			<Text fontSize="$4" fontWeight="600" color={colors.text}>
				🔗 Tailscale Authentication
			</Text>
			<ManualJoin {...props} />
		</YStack>
	)
}
