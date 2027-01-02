import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

import styles from "./CaseStudy.module.css";
import type { CaseStudySection, Shot } from "./types";

function findTitle(sections: readonly CaseStudySection[], id: string) {
	for (const section of sections) {
		if (section.id === id) return section.title;
		const child = section.children?.find((entry) => entry.id === id);
		if (child) return child.title;
	}
	throw new Error(`No case-study section with id "${id}"`);
}

/** Headings take their text from the same outline as the table of contents, so the two can't disagree. */
export function makeHeadings(sections: readonly CaseStudySection[]) {
	function Section({ id, children }: { id: string; children: ReactNode }) {
		return (
			<section className={styles.section} aria-labelledby={id}>
				<h2 id={id}>{findTitle(sections, id)}</h2>
				{children}
			</section>
		);
	}

	function Subheading({ id, suffix }: { id: string; suffix?: ReactNode }) {
		return <h3 id={id}>{findTitle(sections, id)}{suffix}</h3>;
	}

	return { Section, Subheading };
}

/**
 * Marks material that should be replaced later (a recapture, a confirmation,
 * new words). Shown only in development so it never reaches the live site;
 * search the source for "update=" or "UPDATE:" to list them.
 */
export function NeedsUpdate({ note }: { note: string }) {
	if (process.env.NODE_ENV !== "development") return null;
	return <span className={styles.needsUpdate} data-needs-update={note}>Needs update: {note}</span>;
}

type FigureProps = {
	caption: ReactNode;
	update?: string;
	credit?: string;
	shots?: readonly Shot[];
	children?: ReactNode;
	priority?: boolean;
	layout?: "row" | "stack" | "grid";
	/** For the one or two figures a reader can play with: a stronger panel with a "Try it" label. */
	interactive?: boolean;
};

/** Figures are numbered by a CSS counter in document order, so the numbers can't drift. */
export function Figure({ caption, credit, shots, children, priority = false, layout = "row", update, interactive = false }: FigureProps) {
	return (
		<figure className={`${styles.figure} ${interactive ? styles.interactive : ""}`}>
			{update && <NeedsUpdate note={update} />}
			{interactive && <p className={styles.tryIt}>Try it</p>}
			{children && <div className={styles.figureBody}>{children}</div>}
			{shots && shots.length > 0 && <Shots shots={shots} priority={priority} layout={layout} />}
			<figcaption>
				<span className={styles.figureLabel} />
				{caption}
				{credit && <span className={styles.credit}> Built by {credit}.</span>}
			</figcaption>
		</figure>
	);
}

export function Shots({
	shots,
	lead,
	priority = false,
	layout = "row",
}: {
	shots: readonly Shot[];
	/** Rendered first in the same row, e.g. a <Video>. */
	lead?: ReactNode;
	priority?: boolean;
	layout?: "row" | "stack" | "grid";
}) {
	return (
		<div className={`${styles.shots} ${layout === "stack" ? styles.shotsStack : layout === "grid" ? styles.shotsGrid : ""}`}>
			{lead}
			{shots.map((shot) => (
				<div
					key={shot.src}
					className={shot.wide ? styles.shotWide : styles.shotPhone}
					style={{ "--shot-ratio": shot.width / shot.height } as CSSProperties}
				>
					<Image
						src={shot.src}
						width={shot.width}
						height={shot.height}
						alt={shot.alt}
						sizes={shot.wide ? "(max-width: 680px) 100vw, 740px" : "(max-width: 680px) 45vw, 240px"}
						priority={priority}
					/>
				</div>
			))}
		</div>
	);
}

export function DataTable({ head, rows, caption }: { head?: readonly ReactNode[]; rows: readonly (readonly ReactNode[])[]; caption?: string }) {
	return (
		<div className={styles.tableWrap}>
			<table className={styles.table}>
				{caption && <caption className={styles.visuallyHidden}>{caption}</caption>}
				{head && (
					<thead>
						<tr>{head.map((cell, index) => <th key={index} scope="col">{cell}</th>)}</tr>
					</thead>
				)}
				<tbody>
					{rows.map((row, rowIndex) => (
						<tr key={rowIndex}>
							{row.map((cell, cellIndex) => (cellIndex === 0 && !head ? <th key={cellIndex} scope="row">{cell}</th> : <td key={cellIndex}>{cell}</td>))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

export function Callout({ label, children }: { label: string; children: ReactNode }) {
	return (
		<aside className={styles.callout}>
			<p className={styles.calloutLabel}>{label}</p>
			{children}
		</aside>
	);
}

export function CodeBlock({ code, language }: { code: string; language: string }) {
	return (
		<pre className={styles.code} aria-label={`${language} code`} tabIndex={0}>
			<code>{code}</code>
		</pre>
	);
}

type VideoProps = {
	src: string;
	poster: string;
	width: number;
	height: number;
	label: string;
};

export function Video({ src, poster, width, height, label }: VideoProps) {
	return (
		<div className={styles.shotPhone} style={{ "--shot-ratio": width / height } as CSSProperties}>
			<video controls muted playsInline preload="metadata" poster={poster} width={width} height={height} aria-label={label}>
				<source src={src} type="video/mp4" />
			</video>
		</div>
	);
}

/**
 * Reference detail a reader can skip. Figures inside are unnumbered, so the
 * main sequence stays the same whether or not this is open.
 */
export function More({ title, children }: { title: string; children: ReactNode }) {
	return (
		<details className={styles.more}>
			<summary>{title}</summary>
			<div className={styles.moreBody}>{children}</div>
		</details>
	);
}
