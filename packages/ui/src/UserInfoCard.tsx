import type { ReactNode } from 'react'
import { Card, XStack, YStack, Text, Button, H3 } from 'tamagui'
import type { UserInfo } from 'app'
import { getStatusColors, getStatusMessage } from './utils/user-status'

interface UserInfoCardProps {
	user: UserInfo
	onLogout: () => void
	onRefresh?: () => void
	isRefreshing?: boolean
	children?: ReactNode
}

export const UserInfoCard = ({
	user,
	onLogout,
	onRefresh,
	isRefreshing = false,
	children,
}: UserInfoCardProps) => {
	const colors = getStatusColors(user.status)
	const statusInfo = getStatusMessage(user.status)

	return (
		<YStack gap="$4" width="100%" maxWidth={600}>
			{/* Status Card */}
			<Card
				bordered
				padding="$4"
				backgroundColor={colors.bg}
				borderColor={colors.border}
				width="100%"
			>
				<YStack gap="$4">
					{/* Header with status */}
					<XStack gap="$3" alignItems="center">
						<Text fontSize="$5">{statusInfo.icon}</Text>
						<YStack flex={1}>
							<H3 color={colors.text} margin={0}>
								{statusInfo.title}
							</H3>
							<Text fontSize="$2" color={colors.accent}>
								{statusInfo.message}
							</Text>
						</YStack>
					</XStack>

					{/* User Details */}
					<YStack
						gap="$2"
						paddingTop="$2"
						borderTopWidth={1}
						borderTopColor={colors.border}
					>
						<XStack gap="$2" alignItems="center">
							<Text fontWeight="600" color={colors.text}>
								Name:
							</Text>
							<Text color={colors.text}>{user.name}</Text>
						</XStack>

						<XStack gap="$2" alignItems="center">
							<Text fontWeight="600" color={colors.text}>
								Email:
							</Text>
							<Text color={colors.text}>{user.email}</Text>
						</XStack>

						<XStack gap="$2" alignItems="center">
							<Text fontWeight="600" color={colors.text}>
								ID:
							</Text>
							<Text
								fontSize="$2"
								color={colors.accent}
								fontFamily="$body"
								className="numeric-text"
							>
								{user.id}
							</Text>
						</XStack>
					</YStack>

					{/* Status-specific actions */}
					{user.status === 'pending' && onRefresh && (
						<YStack
							paddingTop="$2"
							borderTopWidth={1}
							borderTopColor={colors.border}
						>
							<Button
								size="$4"
								theme="blue"
								onPress={onRefresh}
								disabled={isRefreshing}
								width="100%"
							>
								{isRefreshing ? '🔄 Checking...' : '🔄 Check Status'}
							</Button>
						</YStack>
					)}

					{user.status === 'approved' && children && (
						<YStack
							paddingTop="$2"
							borderTopWidth={1}
							borderTopColor={colors.border}
						>
							{children}
						</YStack>
					)}

					{/* Sign Out Button - Always at bottom */}
					<YStack
						paddingTop="$3"
						borderTopWidth={1}
						borderTopColor={colors.border}
					>
						<Button size="$4" theme="red" onPress={onLogout} width="100%">
							🚪 Sign Out
						</Button>
					</YStack>
				</YStack>
			</Card>
		</YStack>
	)
}
