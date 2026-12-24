import Image from "next/image";
import type { CSSProperties } from "react";

import ExternalLink from "@/components/ExternalLink";
import type { OrganizationEntry } from "@/content/portfolio";

import styles from "./Portfolio.module.css";

type ExperienceListProps = {
	entries: readonly OrganizationEntry[];
	label: string;
	reveal: string;
};

export default function ExperienceList({ entries, label, reveal }: ExperienceListProps) {
	return (
		<section className={`${styles.index} ${reveal}`} aria-label={label}>
			{entries.map((entry) => {
				return (
					<article className={`${styles.entry} ${styles.organizationEntry}`} key={entry.organization}>
						<div className={styles.entryCopy}>
							<ExternalLink className={styles.organizationLogo} href={entry.href} label={`${entry.organization} website`} style={{ "--organization-logo-scale": entry.logoScale ?? 1 } as CSSProperties}>
								<Image src={entry.logo} alt="" aria-hidden="true" width={50} height={50} sizes="50px" draggable={false} />
							</ExternalLink>
							<h2 className={styles.entryHeading}>
								<span className={styles.entryTitle}>{entry.organization}</span>
								{(entry.role || entry.period) && (
									<span className={styles.entryMeta}>
										<span className={styles.entryMetaSeparator}> · </span>
										{entry.role}{entry.role && entry.period && " · "}
										{entry.period && <span className={styles.entryPeriod}>{entry.period}</span>}
									</span>
								)}
							</h2>
							<p>{entry.description}</p>
						</div>
					</article>
				);
			})}
		</section>
	);
}
