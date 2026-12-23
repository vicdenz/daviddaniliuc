export const SITE_ANIMATION = {
	loaderFallbackMs: 4000,
	loaderFadeMs: 60,
	loaderFadeEasing: "ease-in",
	backdropFadeMs: 960,
	backdropFadeEasing: "cubic-bezier(0.16, 1, 0.3, 1)",
	contentRevealMs: 900,
	revealEasing: "cubic-bezier(0.22, 1, 0.36, 1)",
	contentRevealDelayMs: 0,
	nameUnderlineDelayMs: 260,
	sectionDividerRevealDelayMs: 840,
	sectionDividerRevealMs: 220,
	sectionDividerRevealStaggerMs: 70,
	contentRevealStaggerMs: {
		0: 0,
		100: 110,
		200: 265,
		300: 430,
		500: 710,
	},
	shaderRevealDelayMs: 0,
	shaderRevealDurationMs: 1200,
} as const;

export const BACKDROP_ANIMATION = {
	maxPixelRatio: 1.5,
	frameTime: 1000 / 60,
	// The resting drift is slow, so it runs at half rate; scrolling and the reveal use the full rate.
	idleFrameTime: 1000 / 30,
	// Only a trace of the backdrop shows through the paper sheets, so that area is redrawn in
	// this many bands, one per frame. The margin inside each edge is always fully redrawn.
	coveredBands: 16,
	coverMargin: 64,
	revealDelay: SITE_ANIMATION.shaderRevealDelayMs / 1000,
	revealDuration: SITE_ANIMATION.shaderRevealDurationMs / 1000,
	scrollDistanceForMaxBoost: 40,
	baseNoiseSpeed: 1.6,
	maxScrollSpeed: 12,
	scrollReturnDuration: 2.1,
	scrollResponseSmoothing: 10,
} as const;
