// jsdom implements no matchMedia. Tamagui calls it at import time, so anything
// that reaches @low-access/config fails to load without this.
// Guarded because files opting into the node environment have no window.
if (typeof window !== 'undefined' && !window.matchMedia) {
	window.matchMedia = ((query: string) => ({
		matches: false,
		media: query,
		onchange: null,
		addListener: () => {},
		removeListener: () => {},
		addEventListener: () => {},
		removeEventListener: () => {},
		dispatchEvent: () => false,
	})) as typeof window.matchMedia
}
