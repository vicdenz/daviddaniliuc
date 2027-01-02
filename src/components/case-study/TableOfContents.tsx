"use client";

import { useEffect, useRef, useState } from "react";

import { usePageReady } from "@/components/PageReadyContext";

import styles from "./CaseStudy.module.css";
import type { CaseStudySection } from "./types";

type TableOfContentsProps = {
	sections: readonly CaseStudySection[];
	className?: string;
};

export default function TableOfContents({ sections, className = "" }: TableOfContentsProps) {
	const pageReady = usePageReady();
	const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
	const detailsRef = useRef<HTMLDetailsElement>(null);

	// Collapsed on narrow screens, always open in the side column.
	useEffect(() => {
		const narrow = window.matchMedia("(max-width: 1023px)");
		const sync = () => {
			if (detailsRef.current) detailsRef.current.open = !narrow.matches;
		};
		sync();
		narrow.addEventListener("change", sync);
		return () => narrow.removeEventListener("change", sync);
	}, []);

	// The shared page shell scrolls to the top on load, so honour a #section
	// link once the loader has finished.
	useEffect(() => {
		if (!pageReady) return;
		const id = decodeURIComponent(window.location.hash.slice(1));
		const target = id ? document.getElementById(id) : null;
		if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
	}, [pageReady]);

	useEffect(() => {
		const ids = sections.flatMap((section) => [section.id, ...(section.children ?? []).map((child) => child.id)]);
		const headings = ids.map((id) => document.getElementById(id)).filter((element): element is HTMLElement => element !== null);
		const updateActive = () => {
			const line = window.innerHeight * 0.3;
			let current = headings[0]?.id ?? "";
			for (const heading of headings) {
				if (heading.getBoundingClientRect().top <= line) current = heading.id;
				else break;
			}
			// A short last section can't scroll up to the line, so the end of the page counts as reaching it.
			const last = headings[headings.length - 1];
			if (last && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = last.id;
			setActiveId(current);
		};
		let frame = 0;
		const onScroll = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(updateActive);
		};
		updateActive();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
		};
	}, [sections]);

	const closeOnSmallScreens = () => {
		if (detailsRef.current && window.matchMedia("(max-width: 1023px)").matches) detailsRef.current.open = false;
	};

	const keepOpenOnWideScreens = () => {
		if (detailsRef.current && !detailsRef.current.open && !window.matchMedia("(max-width: 1023px)").matches) detailsRef.current.open = true;
	};

	const link = (id: string, title: string) => (
		<a href={`#${id}`} aria-current={activeId === id ? "location" : undefined} onClick={closeOnSmallScreens}>{title}</a>
	);

	return (
		<nav className={`${styles.toc} ${className}`} aria-label="Contents">
			<details ref={detailsRef} className={styles.tocDetails} open onToggle={keepOpenOnWideScreens}>
				<summary>Contents</summary>
				<ol>
					{sections.map((section) => (
						<li key={section.id}>
							{link(section.id, section.title)}
							{section.children && (
								<ol>
									{section.children.map((child) => <li key={child.id}>{link(child.id, child.title)}</li>)}
								</ol>
							)}
						</li>
					))}
				</ol>
			</details>
		</nav>
	);
}
