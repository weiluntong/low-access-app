import { Platform } from 'react-native'

// The bundler copies the file into the build and hands back where it ended up
const emojiFont = require('../../assets/NotoColorEmoji.ttf')

/**
 * Loads emoji fonts for consistent emoji rendering across platforms.
 * Uses a bundled Noto Color Emoji as a fallback for systems without emoji fonts.
 */
export const loadEmojiFont = () => {
	if (Platform.OS === 'web' && typeof document !== 'undefined') {
		// Create comprehensive emoji CSS
		const style = document.createElement('style')
		style.textContent = `
      /* Bundled bitmap (CBDT) build. Don't swap in Google Fonts or a COLRv1
         build: COLRv1 crashes the WebKit renderer in the Linux AppImage. */
      @font-face {
        font-family: 'Noto Color Emoji';
        src: url('${emojiFont.uri ?? emojiFont}') format('truetype');
        font-display: swap;
      }

      /* Global emoji font fallback with bundled font first */
      * {
        font-family: 'Inter', 'Noto Color Emoji', 'Apple Color Emoji', 'Segoe UI Emoji', 'Twemoji Mozilla', 'Android Emoji', sans-serif !important;
      }

      /* Apply emoji rendering to most elements */
      body, body *,
      button, button *,
      span, div, p {
        font-variant-emoji: emoji !important;
      }

      /* Specific targeting for emoji characters */
      .emoji,
      .emoji-text,
      [class*="emoji"],
      button {
        font-family: 'Noto Color Emoji', 'Apple Color Emoji', 'Segoe UI Emoji', monospace !important;
        font-variant-emoji: emoji !important;
        font-feature-settings: 'liga' 1, 'clig' 1 !important;
      }

      /* Exclude ONLY numeric/ID content from emoji rendering */
      .numeric-text {
        font-variant-emoji: normal !important;
        font-family: 'Inter', monospace, sans-serif !important;
      }

      /* Ensure inputs don't get emoji fonts */
      input,
      textarea {
        font-variant-emoji: normal !important;
        font-family: 'Inter', sans-serif !important;
      }
    `

		document.head.appendChild(style)
	}
}
