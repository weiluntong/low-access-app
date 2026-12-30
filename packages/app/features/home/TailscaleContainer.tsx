import { TailscaleSection } from '@low-access/ui'
import { useJoinTailnet, useTailscale } from './hooks'
import { detectPlatform } from './utils/platform'

// Connects the Tailscale hooks to the UI, so the screen doesn't have to.
export function TailscaleContainer({ idToken }: { idToken: string | null }) {
	const {
		tailscaleToken,
		isGeneratingToken,
		generateTailscaleToken,
		copyTokenToClipboard,
	} = useTailscale(idToken)
	const { joinStatus, joinTailnet } = useJoinTailnet()
	const { isTauriApp } = detectPlatform()

	return (
		<TailscaleSection
			isDesktopApp={isTauriApp}
			joinStatus={joinStatus}
			onJoin={joinTailnet}
			tailscaleToken={tailscaleToken}
			isGeneratingToken={isGeneratingToken}
			onGenerateToken={generateTailscaleToken}
			onCopyToken={copyTokenToClipboard}
		/>
	)
}
