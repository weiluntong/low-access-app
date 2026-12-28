import { Card, XStack, YStack, Text, Paragraph, Button } from 'tamagui'
import { getStatusColors } from './utils/user-status'

export interface ManualJoinProps {
	tailscaleToken?: string | null
	isGeneratingToken?: boolean
	onGenerateToken: () => void
	onCopyToken?: () => void
}

export const ManualJoin = ({
	tailscaleToken,
	isGeneratingToken = false,
	onGenerateToken,
	onCopyToken,
}: ManualJoinProps) => {
	// Only approved users get this far
	const colors = getStatusColors('approved')

	return (
		<YStack gap="$3">
			<Paragraph fontSize="$3" color={colors.accent}>
				Generate your Tailscale authentication token for copying
			</Paragraph>

			<Button
				size="$4"
				theme="green"
				width="100%"
				onPress={onGenerateToken}
				disabled={isGeneratingToken}
			>
				{isGeneratingToken ? '🔄 Generating...' : '🎟️ Generate Tailscale Token'}
			</Button>

			{tailscaleToken && (
				<YStack gap="$3">
					<Card
						padding="$3"
						backgroundColor="$backgroundPress"
						borderColor="$borderColor"
						bordered
					>
						<Text
							fontSize="$3"
							fontFamily="$body"
							color="$color11"
							numberOfLines={3}
							ellipsizeMode="middle"
							userSelect="all"
							className="numeric-text"
						>
							{tailscaleToken}
						</Text>
					</Card>

					<XStack gap="$2">
						<Button flex={1} size="$3" theme="blue" onPress={onCopyToken}>
							📋 Copy Token
						</Button>
					</XStack>

					<YStack gap="$2">
						<Text fontSize="$3" fontWeight="600" color={colors.text}>
							Desktop
						</Text>
						<Paragraph fontSize="$2" color={colors.accent}>
							Run: tailscale login --auth-key=[token]
						</Paragraph>
					</YStack>

					<YStack gap="$2">
						<Text fontSize="$3" fontWeight="600" color={colors.text}>
							Mobile
						</Text>
						<Paragraph fontSize="$2" color={colors.accent}>
							1. Install the Tailscale app and open it. Don't sign in yet.
						</Paragraph>
						<Paragraph fontSize="$2" color={colors.accent}>
							2. On the sign-in screen, open the menu in the top right.
						</Paragraph>
						<Paragraph fontSize="$2" color={colors.accent}>
							3. Choose the option to use an auth key.
						</Paragraph>
						<Paragraph fontSize="$2" color={colors.accent}>
							4. Paste your token.
						</Paragraph>
					</YStack>
				</YStack>
			)}
		</YStack>
	)
}
