"use client";

import { useEffect, useRef } from "react";

import { createBackdropAnimation } from "@/components/backdrop/animation";
import { BACKDROP_ANIMATION } from "@/components/backdrop/config";
import { createRenderer } from "@/components/backdrop/renderer";

type TopographicBackdropProps = {
	onReady: () => void;
	reveal: boolean;
};

/** Finds the parts of the canvas behind the paper sheets, as left, bottom, right, top. */
function measureCovers(covers: Float32Array, viewportHeight: number) {
	covers.fill(0);
	if (document.documentElement.dataset.surface !== "paper") return;
	const margin = BACKDROP_ANIMATION.coverMargin;
	document.querySelectorAll(".site-page, .site-footer").forEach((sheet, index) => {
		if (index > 1) return;
		const { left, right, top, bottom } = sheet.getBoundingClientRect();
		covers.set([left + 2, viewportHeight - bottom + margin, right - 2, viewportHeight - top - margin], index * 4);
	});
}

export default function TopographicBackdrop({ onReady, reveal }: TopographicBackdropProps) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const revealRef = useRef(reveal);
	const refresh = useRef(() => {});

	useEffect(() => {
		revealRef.current = reveal;
		refresh.current();
	}, [reveal]);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
		const animation = createBackdropAnimation();
		const covers = new Float32Array(8);
		let renderer: ReturnType<typeof createRenderer> = null;
		let started = false;
		let frame = 0;
		let previousDraw: number | null = null;

		const draw = (moving: boolean) => {
			const width = canvas.clientWidth;
			const height = canvas.clientHeight;
			const pixelRatio = Math.min(Math.max(window.devicePixelRatio, 1), BACKDROP_ANIMATION.maxPixelRatio);
			// A still frame is not redrawn on scroll, so it has to be complete.
			if (moving) measureCovers(covers, height);
			else covers.fill(0);
			const still = { time: 0, noiseTime: 0, reveal: revealRef.current && motionQuery.matches ? 1 : 0 };
			renderer?.draw({ ...(moving ? animation.state : still), covers }, width, height, pixelRatio);
		};
		const isMoving = () => started && revealRef.current && !motionQuery.matches;
		const tick = (timestamp: number) => {
			frame = requestAnimationFrame(tick);
			const busy = animation.isBusy(window.scrollY);
			const elapsed = previousDraw === null ? Infinity : timestamp - previousDraw;
			if (elapsed < (busy ? BACKDROP_ANIMATION.frameTime : BACKDROP_ANIMATION.idleFrameTime) - 1) return;
			animation.step(previousDraw === null ? 0 : elapsed / 1000, window.scrollY);
			previousDraw = timestamp;
			draw(true);
		};
		const update = () => {
			cancelAnimationFrame(frame);
			previousDraw = null;
			if (!started) return;
			if (isMoving()) frame = requestAnimationFrame(tick);
			else draw(false);
		};
		const start = () => {
			renderer = createRenderer(canvas);
			const waitForCompile = () => {
				if (renderer && !renderer.isCompiled()) {
					frame = requestAnimationFrame(waitForCompile);
					return;
				}
				started = renderer?.start() ?? false;
				update();
				// Without WebGL the CSS pattern behind the canvas shows instead.
				onReady();
			};
			waitForCompile();
		};
		const handleContextLost = (event: Event) => {
			event.preventDefault();
			cancelAnimationFrame(frame);
			started = false;
		};

		refresh.current = update;
		start();
		// Redraw at once: resizing a canvas clears it.
		const observer = new ResizeObserver(() => {
			if (started) draw(isMoving());
		});
		observer.observe(canvas);
		motionQuery.addEventListener("change", update);
		canvas.addEventListener("webglcontextlost", handleContextLost);
		canvas.addEventListener("webglcontextrestored", start);
		return () => {
			cancelAnimationFrame(frame);
			refresh.current = () => {};
			observer.disconnect();
			motionQuery.removeEventListener("change", update);
			canvas.removeEventListener("webglcontextlost", handleContextLost);
			canvas.removeEventListener("webglcontextrestored", start);
			renderer?.dispose();
		};
	}, [onReady]);

	return (
		<div className={`topographic-backdrop${reveal ? " topographic-backdrop-ready" : ""}`} aria-hidden="true">
			<canvas ref={canvasRef} />
		</div>
	);
}
