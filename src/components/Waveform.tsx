import { memo } from "react";

type WaveformProps = {
	bars: readonly number[];
	className?: string;
};

const minimumBar = 8;

// Song loudness as evenly spaced bars that stretch to fill the parent and take its text color.
export default memo(function Waveform({ bars, className }: WaveformProps) {
	const path = bars.map((bar, index) => {
		const height = Math.max(bar, minimumBar);
		return `M${index * 3} ${(100 - height) / 2}h2v${height}h-2z`;
	}).join("");

	return (
		<svg className={className} viewBox={`0 0 ${Math.max(bars.length * 3 - 1, 1)} 100`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
			<path d={path} fill="currentColor" />
		</svg>
	);
});
