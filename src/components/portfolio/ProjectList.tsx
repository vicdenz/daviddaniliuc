import Image from "next/image";
import Link from "next/link";

import ExternalLink from "@/components/ExternalLink";
import type { Project } from "@/content/portfolio";
import LinkIcon from "@/components/LinkIcon";

import styles from "./Portfolio.module.css";
import TechStack from "./TechStack";

type ProjectListProps = {
	projects: readonly Project[];
};

export default function ProjectList({ projects }: ProjectListProps) {
	return (
		<section className={`${styles.index} reveal reveal-from-left reveal-offset-24 reveal-300`} aria-label="Selected projects">
			{projects.map((project) => (
				<article className={`${styles.entry} ${styles.projectEntry}`} key={project.title}>
					<div className={styles.entryCopy}>
						<div className={styles.projectHeader}>
							<h2>
								{project.caseStudy ? (
									<Link className={styles.projectTitleLink} href={project.caseStudy}>{project.title}</Link>
								) : (
									<ExternalLink className={styles.projectTitleLink} href={project.href}>{project.title}</ExternalLink>
								)}
							</h2>
							<div className={styles.projectLinks}>
								{project.caseStudy && <Link href={project.caseStudy}>Case study</Link>}
								{project.href && <ExternalLink href={project.href} label={project.title}><LinkIcon name="external" />Visit</ExternalLink>}
								{project.repo && <ExternalLink href={project.repo} label={project.title}><LinkIcon name="github" />Source</ExternalLink>}
							</div>
						</div>
						<TechStack technologies={project.stack} />
						<p>{project.description}</p>
					</div>
					{project.preview && project.href && (
						<div className={styles.projectPreview} aria-hidden="true">
							<Image src={project.preview} alt="" width={1280} height={800} sizes="314px" />
							<span>{new URL(project.href).host}</span>
						</div>
					)}
				</article>
			))}
		</section>
	);
}
