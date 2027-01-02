"use client";

import { createContext, useContext, useId, type ReactNode } from "react";

import styles from "./CaseStudy.module.css";
import { colors } from "./palette";

const MarkerPrefix = createContext("arrow");

export const font = { fontFamily: "var(--sans)" } as const;

/** Spread on SVG text that may sit on a line: a panel-coloured outline keeps it readable. */
export const halo = { paintOrder: "stroke", stroke: colors.panel, strokeWidth: 5, strokeLinejoin: "round" } as const;

type Tone = "plain" | "blue" | "red" | "green" | "muted";

const toneStyles: Record<Tone, { fill: string; stroke: string; text: string }> = {
	plain: { fill: colors.card, stroke: colors.ink, text: colors.text },
	blue: { fill: colors.blueSoft, stroke: colors.blue, text: colors.text },
	red: { fill: colors.redSoft, stroke: colors.red, text: colors.text },
	green: { fill: colors.greenSoft, stroke: colors.green, text: colors.text },
	muted: { fill: "#f1efe7", stroke: colors.quiet, text: colors.muted },
};

/**
 * Two layouts of the same figure: `wide` above 680px, `compact` on phones.
 * CSS hides one with display: none, so screen readers only meet the visible one.
 */
export function ByWidth({ wide, compact }: { wide: ReactNode; compact: ReactNode }) {
	return (
		<>
			<div className={styles.wideOnly}>{wide}</div>
			<div className={styles.compactOnly}>{compact}</div>
		</>
	);
}

type DiagramProps = {
	width: number;
	height: number;
	title: string;
	description: string;
	minWidth?: number;
	children: ReactNode;
};

/** An accessible, responsive SVG: a title and a plain-text description stand in for the drawing. */
export function Diagram({ width, height, title, description, minWidth = 520, children }: DiagramProps) {
	const id = `d${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
	return (
		<svg
			viewBox={`0 0 ${width} ${height}`}
			role="img"
			aria-labelledby={`${id}-title ${id}-desc`}
			style={{ display: "block", width: "100%", minWidth: Math.min(minWidth, width), height: "auto", ...font }}
		>
			<title id={`${id}-title`}>{title}</title>
			<desc id={`${id}-desc`}>{description}</desc>
			<defs>
				<marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
					<path d="M0,0 L10,5 L0,10 z" fill={colors.ink} />
				</marker>
				<marker id={`${id}-arrow-blue`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
					<path d="M0,0 L10,5 L0,10 z" fill={colors.blue} />
				</marker>
				<marker id={`${id}-arrow-red`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
					<path d="M0,0 L10,5 L0,10 z" fill={colors.red} />
				</marker>
			</defs>
			<MarkerPrefix.Provider value={`${id}-arrow`}>{children}</MarkerPrefix.Provider>
		</svg>
	);
}

type BoxProps = {
	x: number;
	y: number;
	width: number;
	height: number;
	lines: readonly string[];
	tone?: Tone;
	bold?: boolean;
	size?: number;
	dashed?: boolean;
};

export function Box({ x, y, width, height, lines, tone = "plain", bold = false, size = 14, dashed = false }: BoxProps) {
	const style = toneStyles[tone];
	const lineHeight = size * 1.3;
	const top = y + height / 2 - ((lines.length - 1) * lineHeight) / 2;
	return (
		<g>
			<rect x={x} y={y} width={width} height={height} rx={8} fill={style.fill} stroke={style.stroke} strokeWidth={1.5} strokeDasharray={dashed ? "5 4" : undefined} />
			{lines.map((line, index) => (
				<text
					key={line}
					x={x + width / 2}
					y={top + index * lineHeight}
					textAnchor="middle"
					dominantBaseline="central"
					fontSize={index === 0 ? size : size - 1.5}
					fontWeight={index === 0 && bold ? 680 : 500}
					fill={index === 0 ? style.text : colors.muted}
				>
					{line}
				</text>
			))}
		</g>
	);
}

type ArrowProps = {
	from: readonly [number, number];
	to: readonly [number, number];
	tone?: "ink" | "blue" | "red";
	dashed?: boolean;
	label?: string;
	labelAt?: readonly [number, number];
	labelAnchor?: "start" | "middle" | "end";
};

export function Arrow({ from, to, tone = "ink", dashed = false, label, labelAt, labelAnchor = "middle" }: ArrowProps) {
	const stroke = tone === "blue" ? colors.blue : tone === "red" ? colors.red : colors.ink;
	const prefix = useContext(MarkerPrefix);
	const marker = `url(#${prefix}${tone === "blue" ? "-blue" : tone === "red" ? "-red" : ""})`;
	const [lx, ly] = labelAt ?? [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - 7];
	return (
		<g>
			<line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={stroke} strokeWidth={1.5} strokeDasharray={dashed ? "5 4" : undefined} markerEnd={marker} />
			{label && (
				<text x={lx} y={ly} textAnchor={labelAnchor} fontSize={12.5} fill={tone === "ink" ? colors.muted : stroke} fontWeight={550} {...halo}>
					{label}
				</text>
			)}
		</g>
	);
}

type SequenceProps = {
	title: string;
	description: string;
	actors: readonly string[];
	steps: readonly SequenceStep[];
	width?: number;
};

export type SequenceStep =
	| { from: number; to: number; label: string; tone?: "ink" | "blue" | "red"; reply?: boolean }
	| { note: string; at: number; span?: number; tone?: "blue" | "red" | "green" | "muted" };

/**
 * A small sequence diagram: lanes for each actor, one row per message.
 * On phones it becomes a numbered list that names the sender and receiver of each step.
 */
export function Sequence(props: SequenceProps) {
	return <ByWidth wide={<SequenceLanes {...props} />} compact={<SequenceSteps {...props} />} />;
}

function SequenceSteps({ title, actors, steps }: SequenceProps) {
	return (
		<ol className={styles.steps} aria-label={title}>
			{steps.map((step, index) => (
				<li key={index} data-tone={step.tone}>
					{"note" in step ? (
						step.note
					) : (
						<>
							<b>{actors[step.from]} <span aria-hidden="true">→</span><span className={styles.visuallyHidden}>to</span> {actors[step.to]}</b>
							{step.label}
						</>
					)}
				</li>
			))}
		</ol>
	);
}

function SequenceLanes({ title, description, actors, steps, width = 680 }: SequenceProps) {
	const margin = 20;
	const headerHeight = 44;
	const rowHeight = 46;
	const laneWidth = (width - margin * 2) / actors.length;
	const laneX = (index: number) => margin + laneWidth * index + laneWidth / 2;
	const height = headerHeight + 24 + steps.length * rowHeight + 10;
	return (
		<Diagram width={width} height={height} title={title} description={description} minWidth={560}>
			{actors.map((actor, index) => (
				<g key={actor}>
					<line x1={laneX(index)} y1={headerHeight} x2={laneX(index)} y2={height - 6} stroke={colors.rule} strokeWidth={1.5} strokeDasharray="3 4" />
					<Box x={laneX(index) - laneWidth / 2 + 8} y={4} width={laneWidth - 16} height={headerHeight - 8} lines={[actor]} bold size={13.5} />
				</g>
			))}
			{steps.map((step, index) => {
				const y = headerHeight + 30 + index * rowHeight;
				if ("note" in step) {
					const span = step.span ?? 1;
					const left = laneX(step.at) - laneWidth / 2 + 10;
					const tone = step.tone ?? "muted";
					return <Box key={index} x={left} y={y - 15} width={laneWidth * span - 20} height={30} lines={[step.note]} tone={tone} size={12.5} />;
				}
				const x1 = laneX(step.from);
				const x2 = laneX(step.to);
				const direction = x2 > x1 ? 1 : -1;
				const tone = step.tone ?? "ink";
				return (
					<Arrow
						key={index}
						from={[x1 + direction * 4, y + 6]}
						to={[x2 - direction * 6, y + 6]}
						tone={tone}
						dashed={step.reply}
						label={step.label}
						labelAt={[(x1 + x2) / 2, y - 4]}
					/>
				);
			})}
		</Diagram>
	);
}

export type TimelineEvent = { time?: string; lines: readonly string[]; tone?: "red" | "green" | "blue" };

export type TimelineTrack = { label: string; outcome: readonly string[]; outcomeTone: "red" | "green"; events: readonly TimelineEvent[] };

type TimelineProps = { title: string; description: string; tracks: readonly TimelineTrack[] };

/** One or more runs of the same events, for comparing how they end. Horizontal on wide screens, stacked on phones. */
export function Timeline(props: TimelineProps) {
	return <ByWidth wide={<TimelineRows {...props} />} compact={<TimelineList {...props} />} />;
}

function TimelineList({ title, tracks }: TimelineProps) {
	return (
		<div role="group" aria-label={title}>
			{tracks.map((track) => (
				<div key={track.label} className={styles.track}>
					<p>{track.label}: <span data-tone={track.outcomeTone}>{track.outcome.join(" ").toLowerCase()}</span></p>
					<ol className={`${styles.steps} ${styles.timedSteps}`}>
						{track.events.map((event, index) => (
							<li key={index} data-tone={event.tone}>
								<b>{event.time}</b>
								{event.lines.join(" ")}
							</li>
						))}
					</ol>
				</div>
			))}
		</div>
	);
}

function TimelineRows({ title, description, tracks }: TimelineProps) {
	const width = 760;
	const left = 108;
	const trackHeight = 132;
	const step = (width - left - 60) / (Math.max(...tracks.map((track) => track.events.length)) - 1);
	return (
		<Diagram width={width} height={tracks.length * trackHeight - 24} minWidth={640} title={title} description={description}>
			{tracks.map((track, trackIndex) => {
				const y = 38 + trackIndex * trackHeight;
				return (
					<g key={track.label}>
						{trackIndex > 0 && <line x1={10} y1={y - 46} x2={width - 10} y2={y - 46} stroke={colors.rule} strokeDasharray="3 4" />}
						<text x={6} y={y + 4} fontSize={14.5} fontWeight={700} fill={colors.text}>{track.label}</text>
						{track.outcome.map((line, index) => (
							<text key={line} x={6} y={y + 26 + index * 15} fontSize={12} fontWeight={700} fill={colors[track.outcomeTone]}>{line}</text>
						))}
						<line x1={left} y1={y} x2={left + step * (track.events.length - 1)} y2={y} stroke={colors.ink} strokeWidth={1.5} />
						{track.events.map((event, index) => {
							const x = left + step * index;
							const color = event.tone ? colors[event.tone] : colors.ink;
							return (
								<g key={index}>
									<circle cx={x} cy={y} r={5.5} fill={event.tone ? color : colors.card} stroke={color} strokeWidth={1.8} />
									{event.time && <text x={x} y={y - 13} textAnchor="middle" fontSize={12} fontWeight={650} fill={colors.muted}>{event.time}</text>}
									{event.lines.map((line, lineIndex) => (
										<text key={line} x={x} y={y + 24 + lineIndex * 15} textAnchor="middle" fontSize={12} fill={event.tone ? color : colors.text} fontWeight={event.tone ? 620 : 500}>
											{line}
										</text>
									))}
								</g>
							);
						})}
					</g>
				);
			})}
		</Diagram>
	);
}

/** A branching diagram as a list of "if this, then that" rows. Use it as the `compact` side of `ByWidth`. */
export function Cases({ title, intro, items }: { title: string; intro?: string; items: readonly { when: string; then: string; tone?: "red" | "green" | "blue" }[] }) {
	return (
		<div role="group" aria-label={title}>
			{intro && <p className={styles.casesIntro}>{intro}</p>}
			<ul className={styles.cases}>
				{items.map((item) => (
					<li key={item.when} data-tone={item.tone}>
						{item.when}
						<b>{item.then}</b>
					</li>
				))}
			</ul>
		</div>
	);
}
