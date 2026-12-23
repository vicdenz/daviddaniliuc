import { BACKDROP_ANIMATION } from "@/components/backdrop/config";

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Advances the noise drift, which speeds up and reverses with scrolling, and the opening reveal. */
export function createBackdropAnimation() {
	const restingRate = 1;
	let previousScrollY: number | null = null;
	let noiseRate = restingRate;
	let returnStartRate = restingRate;
	let returnElapsed: number = BACKDROP_ANIMATION.scrollReturnDuration;
	let revealElapsed = 0;
	const state = { time: 0, noiseTime: 0, reveal: 0 };

	return {
		state,
		/** True while the reveal or a response to scrolling is still playing. */
		isBusy: (scrollY: number) => state.reveal < 1 || returnElapsed < BACKDROP_ANIMATION.scrollReturnDuration || (previousScrollY !== null && scrollY !== previousScrollY),
		step(delta: number, scrollY: number) {
			const frameDelta = Math.min(delta, 0.05);
			const scrollDelta = previousScrollY === null ? 0 : scrollY - previousScrollY;
			previousScrollY = scrollY;

			const activity = Math.min(Math.abs(scrollDelta) / BACKDROP_ANIMATION.scrollDistanceForMaxBoost, 1);
			let targetRate: number;
			if (activity > 0) {
				targetRate = Math.sign(scrollDelta) * (1 + (BACKDROP_ANIMATION.maxScrollSpeed - 1) * activity);
				returnStartRate = targetRate;
				returnElapsed = 0;
			} else {
				returnElapsed = Math.min(returnElapsed + frameDelta, BACKDROP_ANIMATION.scrollReturnDuration);
				const progress = returnElapsed / BACKDROP_ANIMATION.scrollReturnDuration;
				targetRate = returnStartRate + (restingRate - returnStartRate) * (1 - (1 - progress) ** 3);
			}
			noiseRate += (targetRate - noiseRate) * (1 - Math.exp(-BACKDROP_ANIMATION.scrollResponseSmoothing * frameDelta));
			state.time += frameDelta;
			state.noiseTime += frameDelta * BACKDROP_ANIMATION.baseNoiseSpeed * noiseRate;

			// Counted from the first visible frame, so a late start still plays the whole reveal.
			revealElapsed += frameDelta;
			const progress = clamp((revealElapsed - BACKDROP_ANIMATION.revealDelay) / BACKDROP_ANIMATION.revealDuration, 0, 1);
			state.reveal = 1 - (1 - progress) ** 4;
		},
	};
}
