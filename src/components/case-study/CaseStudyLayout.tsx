import Link from "next/link";
import type { ReactNode } from "react";

import styles from "./CaseStudy.module.css";
import TableOfContents from "./TableOfContents";
import type { CaseStudyMeta, CaseStudySection } from "./types";

type CaseStudyLayoutProps = {
	meta: CaseStudyMeta;
	sections: readonly CaseStudySection[];
	children: ReactNode;
};

export default function CaseStudyLayout({ meta, sections, children }: CaseStudyLayoutProps) {
	return (
		<main className={`site-page ${styles.caseStudy}`}>
			<header className={`${styles.header} reveal reveal-from-bottom reveal-offset-24 reveal-0`}>
				<div className={styles.titleRow}>
					<p className={styles.eyebrow}>Project · {meta.period}</p>
					<Link className={styles.backLink} href="/">Back home</Link>
				</div>
				<h1 className="site-page-title">{meta.title}</h1>
				<p className={styles.tagline}>{meta.tagline}</p>
				{meta.stats && meta.stats.length > 0 && (
					<dl className={styles.stats}>
						{meta.stats.map((stat) => (
							<div key={stat.label}>
								<dt>{stat.label}</dt>
								<dd>{stat.value}</dd>
							</div>
						))}
					</dl>
				)}
			</header>

			<div className={styles.body}>
				<aside className={`${styles.rail} reveal reveal-from-left reveal-offset-24 reveal-100`} aria-label="Project details and contents">
					<dl className={styles.details}>
						{meta.details.map((detail) => (
							<div key={detail.label}>
								<dt>{detail.label}</dt>
								<dd>{detail.value}</dd>
							</div>
						))}
					</dl>
					<TableOfContents sections={sections} />
				</aside>
				<article className={`${styles.article} reveal reveal-from-bottom reveal-offset-24 reveal-200`}>{children}</article>
			</div>
		</main>
	);
}
