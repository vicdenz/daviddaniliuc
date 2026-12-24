type RopeWrap = {
	/** Rope thickness in px. */
	thickness: number;
	/** How far the rope reaches past the sheet's left edge, and how far it drops on the way: the page stack's size. */
	over: number;
	drop: number;
	/** How far the rope lies on the sheet. */
	tail: number;
	/** Height of the tile, which is the smallest gap between two wraps. */
	spacing: number;
};

type Point = readonly [x: number, y: number];

const INK = "#05090d";
const BLUE = "#2457d6";
const PAPER = "#faf8f0";
/** Room round the rope for its outline. */
const MARGIN = 2;
/** Browsers draw a repeated SVG at its own size, so it is made larger and scaled down to stay sharp on dense screens. */
const DENSITY = 4;

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Draws one rope wrap as an SVG tile. The rope runs over the edge of the page stack and is built from strands
 * placed by distance along that path, so the twist stays even through the bend at any size.
 */
function ropeWrap({ thickness, over, drop, tail, spacing }: RopeWrap) {
	const middle = spacing / 2;
	const edge = MARGIN + thickness / 2 + over;
	const width = Math.ceil(edge + tail + MARGIN);
	const slope = Math.hypot(over, drop);
	const length = slope + tail;

	// A point `along` the rope and `across` it, from -1 (upper side) to 1 (lower side).
	const at = (along: number, across: number): Point => {
		const s = Math.min(length, Math.max(0, along));
		// Turn gradually from the slope to level, so strands fan round the bend instead of folding.
		const bend = Math.min(1, Math.max(0, (s - slope) / thickness + 0.5));
		const angle = -Math.atan2(drop, over) * (1 - bend);
		const [x, y] = s < slope
			? [edge - over * (1 - s / slope), middle + drop * (1 - s / slope)]
			: [edge + s - slope, middle];
		const toEnd = Math.min(s, length - s) / (thickness / 2);
		const half = (thickness / 2) * Math.sqrt(Math.min(1, 0.2 + toEnd));
		return [x - Math.sin(angle) * across * half, y + Math.cos(angle) * across * half];
	};
	const text = ([x, y]: Point) => `${round(x)} ${round(y)}`;

	const pitch = length / Math.round(length / (thickness * 0.6));
	const lean = thickness * 1.05;
	const seam = (along: number) => `${text(at(along + lean / 2, -1))}Q${text(at(along + lean / 4, -0.3))} ${text(at(along, 0))}T${text(at(along - lean / 2, 1))}`;
	const seams: string[] = [];
	const upper: string[] = [];
	const lower: string[] = [];
	for (let along = 0; along <= length + 0.01; along += pitch) {
		if (along > pitch / 2 && along < length - pitch / 2) seams.push(`M${seam(along)}`);
		// Each strand swells a little past the rope's sides, which gives it a rope outline rather than a tube's.
		upper.push(`Q${text(at(along + pitch / 2, -1.35))} ${text(at(along + pitch, -1))}`);
		lower.unshift(`Q${text(at(along - pitch / 2, 1.35))} ${text(at(along - pitch, 1))}`);
	}
	const outline = `M${text(at(0, -1))}${upper.join("")}L${text(at(length, 1))}${lower.join("")}Z`;

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * DENSITY}" height="${spacing * DENSITY}" viewBox="0 0 ${width} ${spacing}" fill="none" stroke-linejoin="round" stroke-linecap="round">`
		+ `<path d="${outline}" fill="${BLUE}" stroke="${INK}" stroke-width="1.1"/>`
		+ `<path d="${seams.join("")}" stroke="${PAPER}" stroke-width="${round(thickness * 0.15)}"/></svg>`;
	return { image: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, size: `${width}px ${spacing}px`, width: `${width}px`, left: `${-edge}px` };
}

const wide = ropeWrap({ thickness: 6, over: 9.6, drop: 8, tail: 19, spacing: 92 });
const narrow = ropeWrap({ thickness: 4.4, over: 4.8, drop: 3.6, tail: 8, spacing: 78 });

/** Custom properties for the sheet binding in globals.css. */
export const ropeProperties = {
	"--rope-wide": wide.image,
	"--rope-wide-size": wide.size,
	"--rope-wide-width": wide.width,
	"--rope-wide-left": wide.left,
	"--rope-narrow": narrow.image,
	"--rope-narrow-size": narrow.size,
	"--rope-narrow-width": narrow.width,
	"--rope-narrow-left": narrow.left,
} as Record<string, string>;
