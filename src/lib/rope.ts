type RopeWrap = {
	/** Rope thickness in px. */
	thickness: number;
	/** How far the rope reaches past the sheet's left edge, and how far it drops on the way: the page stack's size. */
	over: number;
	drop: number;
	/** How far the rope lies on the sheet. */
	tail: number;
	strands: number;
	/** Width of the cut between strands. Cuts under 1px blur on ordinary screens. */
	cut: number;
	/** Distance from one wrap to the next, in whole px. */
	spacing: number;
};

type Point = readonly [x: number, y: number];

const INK = "#05090d";
const BLUE = "#2457d6";
const PAPER = "#faf8f0";
/** Width of the ink line round the rope. */
const OUTLINE = 1;
/** Angle of the cuts to the rope. */
const TWIST = (56 * Math.PI) / 180;

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Draws one rope wrap as an SVG tile: a solid cord that bends over the edge of the page stack, cut into equal
 * strands. Cuts are placed by distance along the cord and turn with it, so the twist stays even round the bend.
 */
function ropeWrap({ thickness, over, drop, tail, strands, cut, spacing }: RopeWrap) {
	const middle = spacing / 2;
	const margin = thickness / 2 + OUTLINE;
	const edge = Math.ceil(margin + over);
	const width = Math.ceil(edge + tail + margin);

	const start: Point = [edge - over, middle + drop];
	const control: Point = [edge - over * 0.25, middle];
	const level: Point = [edge + over * 0.4, middle];
	const end: Point = [edge + tail, middle];
	const cord = `M${start.map(round).join(" ")}Q${control.map(round).join(" ")} ${level.map(round).join(" ")}H${round(end[0])}`;

	// The cord as short steps, to measure distance along it. The first and last carry on through the round ends.
	const points: Point[] = Array.from({ length: 41 }, (_, i) => {
		const t = i / 40;
		const mix = (axis: 0 | 1) => (1 - t) ** 2 * start[axis] + 2 * t * (1 - t) * control[axis] + t ** 2 * level[axis];
		return [mix(0), mix(1)];
	});
	points.push(end);
	const steps = points.slice(1).map((to, i) => {
		const from = points[i];
		return { from, length: Math.hypot(to[0] - from[0], to[1] - from[1]), angle: Math.atan2(to[1] - from[1], to[0] - from[0]) };
	});
	const length = steps.reduce((sum, step) => sum + step.length, 0);

	const reach = (thickness / 2 + OUTLINE) / Math.sin(TWIST);
	let cuts = "";
	for (let i = 1; i < strands; i++) {
		let along = (i / strands) * (length + thickness) - thickness / 2;
		const step = steps.find((candidate, index) => {
			if (along <= candidate.length || index === steps.length - 1) return true;
			along -= candidate.length;
			return false;
		})!;
		const x = step.from[0] + Math.cos(step.angle) * along;
		const y = step.from[1] + Math.sin(step.angle) * along;
		const dx = Math.cos(step.angle - TWIST) * reach;
		const dy = Math.sin(step.angle - TWIST) * reach;
		cuts += `M${round(x - dx)} ${round(y - dy)}L${round(x + dx)} ${round(y + dy)}`;
	}

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${spacing}" fill="none">`
		+ `<mask id="cord" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${spacing}"><path d="${cord}" stroke="#fff" stroke-width="${thickness}" stroke-linecap="round"/></mask>`
		+ `<g stroke-linecap="round"><path d="${cord}" stroke="${INK}" stroke-width="${thickness + OUTLINE * 2}"/>`
		+ `<path d="${cord}" stroke="${BLUE}" stroke-width="${thickness}"/></g>`
		// The mask keeps the cuts inside the outline, so it stays one smooth line.
		+ `<path d="${cuts}" stroke="${PAPER}" stroke-width="${cut}" mask="url(#cord)"/></svg>`;
	return { image: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, width: `${width}px`, left: `${-edge}px`, spacing: `${spacing}px` };
}

const wide = ropeWrap({ thickness: 5.56, over: 9.6, drop: 8, tail: 15.3, strands: 5, cut: 1.4, spacing: 134 });
const narrow = ropeWrap({ thickness: 4.55, over: 4.8, drop: 3.6, tail: 4.6, strands: 3, cut: 1.3, spacing: 110 });

/** Custom properties for the sheet binding in globals.css. */
export const ropeProperties = {
	"--rope-wide": wide.image,
	"--rope-wide-width": wide.width,
	"--rope-wide-left": wide.left,
	"--rope-wide-spacing": wide.spacing,
	"--rope-narrow": narrow.image,
	"--rope-narrow-width": narrow.width,
	"--rope-narrow-left": narrow.left,
	"--rope-narrow-spacing": narrow.spacing,
} as Record<string, string>;
