import { Fragment } from "react";

import { colors } from "@/components/case-study/palette";
import { ByWidth, Diagram, halo } from "@/components/case-study/svg";

// Data copied from the archive's data/*.csv files (cover-benchmark, pr-timeline,
// commits-per-day, lines-by-area), as measured on Dec 9, 2026. Each chart is
// drawn twice, once at desktop width and once at phone width.

const cover = [
	{ items: 4, combinations: 15, ns: 46.95, label: "47 ns" },
	{ items: 8, combinations: 255, ns: 1403, label: "1.4 µs" },
	{ items: 12, combinations: 4095, ns: 31746, label: "32 µs" },
	{ items: 16, combinations: 65535, ns: 646800, label: "0.65 ms" },
	{ items: 20, combinations: 1048575, ns: 12612049, label: "12.6 ms" },
];

export function MatchingCost() {
	return <ByWidth wide={<MatchingChart width={640} />} compact={<MatchingChart width={300} />} />;
}

function MatchingChart({ width }: { width: number }) {
	const height = 300;
	const left = width > 400 ? 64 : 48;
	const right = width - (width > 400 ? 24 : 8);
	const top = 18;
	const bottom = 250;
	const x = (items: number) => left + ((items - 4) / 16) * (right - left);
	const minLog = 1;
	const maxLog = 8;
	const y = (ns: number) => bottom - ((Math.log10(ns) - minLog) / (maxLog - minLog)) * (bottom - top);
	const ticks = [
		{ ns: 10, label: "10 ns" },
		{ ns: 1e3, label: "1 µs" },
		{ ns: 1e5, label: "100 µs" },
		{ ns: 1e7, label: "10 ms" },
	];
	const path = cover.map((point, index) => `${index === 0 ? "M" : "L"}${x(point.items)},${y(point.ns)}`).join(" ");
	return (
		<Diagram
			width={width}
			height={height}
			minWidth={0}
			title="Worst-case matching time by number of open debts"
			description={`Log scale. Trying every combination doubles with each extra debt: ${cover.map((point) => `${point.items} debts, ${point.combinations.toLocaleString("en-US")} combinations, ${point.label}`).join("; ")}. The limit is 12 open debts. Measured on an Apple M2.`}
		>
			<rect x={x(12)} y={top} width={right - x(12)} height={bottom - top} fill={colors.redSoft} opacity={0.55} />
			{ticks.map((tick) => (
				<g key={tick.ns}>
					<line x1={left} y1={y(tick.ns)} x2={right} y2={y(tick.ns)} stroke={colors.rule} strokeDasharray="3 4" />
					<text x={left - 8} y={y(tick.ns)} textAnchor="end" dominantBaseline="central" fontSize={12} fill={colors.muted}>{tick.label}</text>
				</g>
			))}
			<line x1={left} y1={bottom} x2={right} y2={bottom} stroke={colors.ink} />
			<line x1={x(12)} y1={top} x2={x(12)} y2={bottom} stroke={colors.red} strokeWidth={1.5} strokeDasharray="5 4" />
			<text x={x(12) + 6} y={bottom - 10} fontSize={12} fontWeight={650} fill={colors.red}>Limit: 12 debts</text>
			<path d={path} fill="none" stroke={colors.blue} strokeWidth={2.2} />
			{cover.map((point) => (
				<g key={point.items}>
					<circle cx={x(point.items)} cy={y(point.ns)} r={4.5} fill={colors.blue} />
					<text x={x(point.items) + (point.items === 4 ? 9 : -8)} y={y(point.ns) + (point.items === 4 ? 14 : -12)} textAnchor={point.items === 4 ? "start" : "end"} fontSize={12.5} fontWeight={650} fill={colors.text} {...halo}>{point.label}</text>
					<text x={x(point.items)} y={bottom + 18} textAnchor="middle" fontSize={12.5} fill={colors.text}>{point.items}</text>
				</g>
			))}
			<text x={(left + right) / 2} y={height - 6} textAnchor="middle" fontSize={12} fill={colors.muted}>Open debts for one person</text>
		</Diagram>
	);
}

// The five stacked backend pull requests, then the other 14 grouped by the day they were opened.
const stack = [
	{ name: "Split rules and guests", days: 33.7 },
	{ name: "Saving a split once", days: 33.8 },
	{ name: "Editing", days: 33.8 },
	{ name: "Deleting and restoring", days: 35.5 },
	{ name: "Balances per person", days: 35.6 },
];
const stackOpened = "2026-10-21";
const others = [
	{ opened: "2026-11-04", days: 0.3 },
	{ opened: "2026-12-01", days: 0.8 },
	{ opened: "2026-12-02", days: 0.5 },
	{ opened: "2026-12-05", days: 1.0 },
	{ opened: "2026-12-06", days: 0.3 },
	{ opened: "2026-12-07", days: 0.4 },
];

const dayMs = 86_400_000;
const dayIndex = (date: string, start: string) => (Date.parse(`${date}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / dayMs;

function DateAxis({ start, end, x, y, top, marks }: { start: string; end: string; x: (day: number) => number; y: number; top: number; marks: readonly string[] }) {
	const total = dayIndex(end, start);
	return (
		<g>
			<line x1={x(0)} y1={y} x2={x(total)} y2={y} stroke={colors.ink} />
			{marks.map((mark) => {
				const day = dayIndex(mark, start);
				const label = new Date(`${mark}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
				return (
					<g key={mark}>
						<line x1={x(day)} y1={top} x2={x(day)} y2={y} stroke={colors.rule} strokeDasharray="2 4" />
						<text x={Math.max(x(day), 20)} y={y + 16} textAnchor="middle" fontSize={11.5} fill={colors.muted}>{label}</text>
					</g>
				);
			})}
		</g>
	);
}

export function PullRequestTimeline() {
	return <ByWidth wide={<PullRequestBars width={680} />} compact={<PullRequestBars width={300} compact />} />;
}

function PullRequestBars({ width, compact = false }: { width: number; compact?: boolean }) {
	const left = compact ? 4 : 176;
	const right = width - 12;
	const rowHeight = compact ? 42 : 31;
	const top = 6;
	const start = "2026-10-20";
	const end = "2026-12-09";
	const span = dayIndex(end, start);
	const x = (day: number) => left + (day / span) * (right - left);
	const axisY = top + (stack.length + 1) * rowHeight + 6;
	const barY = (row: number) => top + row * rowHeight + (compact ? 21 : 7);
	const label = (row: number, name: string, note?: string) => (
		<text x={compact ? left : 0} y={top + row * rowHeight + (compact ? 12 : 15)} dominantBaseline="central" fontSize={13} fontWeight={600} fill={colors.text} {...halo}>
			{name}
			{note && <tspan fontWeight={500} fill={colors.muted}> {note}</tspan>}
		</text>
	);
	return (
		<Diagram
			width={width}
			height={axisY + 24}
			minWidth={0}
			title="19 pull requests, from opened to merged"
			description={`The five stacked backend pull requests were opened on October 21 and took about five weeks to merge: ${stack.map((pr) => `${pr.name}, ${pr.days} days`).join("; ")}. The other 14 were opened between November 4 and December 7 and took a day or less each.`}
		>
			<DateAxis start={start} end={end} x={x} y={axisY} top={top} marks={["2026-10-21", "2026-11-04", "2026-11-18", "2026-12-02"]} />
			{stack.map((pr, row) => {
				const barX = x(dayIndex(stackOpened, start));
				const barEnd = x(dayIndex(stackOpened, start) + pr.days);
				return (
					<g key={pr.name}>
						{label(row, pr.name)}
						<rect x={barX} y={barY(row)} width={barEnd - barX} height={16} rx={2} fill={colors.blue} />
						<text x={barEnd + 7} y={barY(row) + 8} dominantBaseline="central" fontSize={12} fill={colors.muted} {...halo}>{Math.round(pr.days)} days</text>
					</g>
				);
			})}
			{label(stack.length, "The other 14", compact ? "(a day or less each)" : undefined)}
			{others.map((day) => {
				const barX = x(dayIndex(day.opened, start));
				return <rect key={day.opened} x={barX} y={barY(stack.length)} width={Math.max((x(day.days) - x(0)) * 0.85, 3)} height={16} rx={1} fill={colors.ink} />;
			})}
			{!compact && <text x={x(dayIndex("2026-12-01", start)) - 8} y={barY(stack.length) + 8} textAnchor="end" dominantBaseline="central" fontSize={12} fill={colors.muted} {...halo}>a day or less each</text>}
		</Diagram>
	);
}

const commits = [
	{ date: "2026-10-26", count: 4 },
	{ date: "2026-10-27", count: 2 },
	{ date: "2026-11-03", count: 3 },
	{ date: "2026-11-04", count: 3 },
	{ date: "2026-11-12", count: 3 },
	{ date: "2026-11-16", count: 6 },
	{ date: "2026-11-19", count: 8 },
	{ date: "2026-11-20", count: 1 },
	{ date: "2026-11-22", count: 2 },
	{ date: "2026-11-23", count: 1 },
	{ date: "2026-12-01", count: 2 },
	{ date: "2026-12-02", count: 10 },
	{ date: "2026-12-03", count: 4 },
	{ date: "2026-12-05", count: 7 },
	{ date: "2026-12-06", count: 11 },
	{ date: "2026-12-07", count: 7 },
];

export function CommitsPerDay() {
	return <ByWidth wide={<CommitBars width={680} />} compact={<CommitBars width={300} compact />} />;
}

function CommitBars({ width, compact = false }: { width: number; compact?: boolean }) {
	const left = compact ? 22 : 36;
	const right = width - (compact ? 4 : 12);
	const top = compact ? 56 : 40;
	const bottom = top + 180;
	const start = "2026-10-19";
	const end = "2026-12-10";
	const span = dayIndex(end, start);
	const x = (day: number) => left + (day / span) * (right - left);
	const y = (count: number) => bottom - ((bottom - top) * count) / 12;
	const slot = (right - left) / span;
	const annotate = (date: string) => x(dayIndex(date, start) + 0.5);
	return (
		<Diagram
			width={width}
			height={bottom + 40}
			minWidth={0}
			title="My commits per day"
			description={`Non-merge commits by day, in Toronto time: ${commits.map((day) => `${day.date}, ${day.count}`).join("; ")}. The stack was opened on October 21 and merged November 23 to 25; the team handed the project over to Savi on December 7.`}
		>
			<rect x={annotate("2026-11-23") - slot / 2} y={top - 6} width={slot * 3} height={bottom - top + 6} fill={colors.blueSoft} />
			{[0, 5, 10].map((tick) => (
				<g key={tick}>
					<line x1={left} y1={y(tick)} x2={right} y2={y(tick)} stroke={colors.rule} strokeDasharray={tick === 0 ? undefined : "3 4"} />
					<text x={left - 8} y={y(tick)} textAnchor="end" dominantBaseline="central" fontSize={11.5} fill={colors.muted}>{tick}</text>
				</g>
			))}
			{[
				{ date: "2026-10-21", label: "Stack opened", anchor: "start" as const },
				{ date: "2026-11-24", label: "Stack merged", anchor: "middle" as const },
				{ date: "2026-12-07", label: "Handed over", anchor: "end" as const },
			].map((mark) => (
				<g key={mark.date}>
					<line x1={annotate(mark.date)} y1={top - 6} x2={annotate(mark.date)} y2={bottom} stroke={colors.blue} strokeDasharray={mark.date === "2026-11-24" ? undefined : "4 3"} strokeOpacity={mark.date === "2026-11-24" ? 0 : 1} />
					<text x={annotate(mark.date) + (mark.anchor === "start" ? 4 : mark.anchor === "end" ? -4 : 0)} y={top - (compact && mark.anchor === "end" ? 30 : 14)} textAnchor={mark.anchor} fontSize={11.5} fontWeight={650} fill={colors.blue}>{mark.label}</text>
				</g>
			))}
			{commits.map((day) => {
				const center = annotate(day.date);
				return (
					<g key={day.date}>
						<rect x={center - slot * 0.4} y={y(day.count)} width={slot * 0.8} height={bottom - y(day.count)} rx={1.5} fill={colors.ink} />
						{day.count >= 10 && <text x={center} y={y(day.count) - 6} textAnchor="middle" fontSize={11} fontWeight={650} fill={colors.text}>{day.count}</text>}
					</g>
				);
			})}
			<DateAxis start={start} end={end} x={(day) => x(day + 0.5)} y={bottom} top={bottom} marks={["2026-10-21", "2026-11-04", "2026-11-18", "2026-12-02"]} />
		</Diagram>
	);
}

const lines = [
	{ area: "Go backend", code: 6322, tests: 4681 },
	{ area: "Mobile (TypeScript)", code: 5289, tests: 3737 },
	{ area: "End-to-end tests", code: 0, tests: 2421 },
	{ area: "Docs", code: 410, tests: 0 },
	{ area: "Other", code: 45, tests: 25 },
];

export function LinesByArea() {
	return <ByWidth wide={<LineBars width={680} />} compact={<LineBars width={300} compact />} />;
}

function LineBars({ width, compact = false }: { width: number; compact?: boolean }) {
	const labelWidth = compact ? 0 : 150;
	const right = width - (compact ? 52 : 80);
	const rowHeight = compact ? 46 : 34;
	const labelOffset = compact ? 0 : 11;
	const barOffset = compact ? 12 : 0;
	const top = 34;
	const max = 11_003;
	const scale = (value: number) => (value / max) * (right - labelWidth);
	const total = lines.reduce((sum, row) => sum + row.code + row.tests, 0);
	const tests = lines.reduce((sum, row) => sum + row.tests, 0);
	return (
		<Diagram
			width={width}
			height={top + lines.length * rowHeight + 16}
			minWidth={0}
			title="Where the lines are"
			description={`Surviving lines on Savi's main branch on December 9: ${lines.map((row) => `${row.area}, ${row.code.toLocaleString("en-US")} code and ${row.tests.toLocaleString("en-US")} tests`).join("; ")}. Total ${total.toLocaleString("en-US")}, of which ${tests.toLocaleString("en-US")} are tests.`}
		>
			<g transform={`translate(${labelWidth}, 14)`}>
				<rect width={11} height={11} y={-9} rx={2} fill={colors.ink} />
				<text x={17} fontSize={12} fill={colors.muted}>Code and docs</text>
				<rect x={120} width={11} height={11} y={-9} rx={2} fill={colors.blue} />
				<text x={137} fontSize={12} fill={colors.muted}>Tests</text>
			</g>
			{lines.map((row, index) => {
				const y = top + index * rowHeight;
				const codeWidth = scale(row.code);
				const testWidth = scale(row.tests);
				return (
					<Fragment key={row.area}>
						<text x={0} y={y + labelOffset} dominantBaseline="central" fontSize={13} fill={colors.text}>{row.area}</text>
						<rect x={labelWidth} y={y + barOffset} width={codeWidth} height={22} fill={colors.ink} />
						<rect x={labelWidth + codeWidth} y={y + barOffset} width={testWidth} height={22} fill={colors.blue} />
						<text x={labelWidth + codeWidth + testWidth + 8} y={y + barOffset + 11} dominantBaseline="central" fontSize={12.5} fontWeight={600} fill={colors.text}>{(row.code + row.tests).toLocaleString("en-US")}</text>
					</Fragment>
				);
			})}
		</Diagram>
	);
}
