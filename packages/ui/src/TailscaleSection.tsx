import { useState } from 'react'
import { YStack, XStack, Text, Button } from 'tamagui'
import { ManualJoin, type ManualJoinProps } from './ManualJoin'
import { AutomaticJoin, type AutomaticJoinProps } from './AutomaticJoin'
import { getStatusColors } from './utils/user-status'

type TailscaleSectionProps = ManualJoinProps &
	AutomaticJoinProps & {
		isDesktopApp: boolean
	}

const tabs = [
	{ value: 'automatic', label: 'Automatic' },
	{ value: 'manual', label: 'Manual' },
] as const

export const TailscaleSection = ({
	isDesktopApp,
	joinStatus,
	onJoin,
	...manualProps
}: TailscaleSectionProps) => {
	const colors = getStatusColors('approved')
	const [tab, setTab] = useState<(typeof tabs)[number]['value']>('automatic')

	return (
		<YStack gap="$2">
			<Text fontSize="$4" fontWeight="600" color={colors.text}>
				🔗 Tailscale Authentication
			</Text>

			{isDesktopApp && (
				<XStack gap="$2" role="tablist">
					{tabs.map(({ value, label }) => (
						<Button
							key={value}
							flex={1}
							size="$3"
							role="tab"
							aria-selected={tab === value}
							theme={tab === value ? 'green' : null}
							onPress={() => setTab(value)}
						>
							{label}
						</Button>
					))}
				</XStack>
			)}

			{isDesktopApp && tab === 'automatic' ? (
				<AutomaticJoin joinStatus={joinStatus} onJoin={onJoin} />
			) : (
				<ManualJoin {...manualProps} />
			)}
		</YStack>
	)
}
