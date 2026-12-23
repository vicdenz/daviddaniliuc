import { education, experiences, projects } from "@/content/portfolio";
import ExternalLink from "@/components/ExternalLink";
import LinkIcon from "@/components/LinkIcon";

import ExperienceList from "./ExperienceList";
import LatestTrack from "./LatestTrack";
import NameUnderline from "./NameUnderline";
import styles from "./Portfolio.module.css";
import ProjectList from "./ProjectList";
import SectionDivider from "./SectionDivider";

// The song strip under the intro is built but not shown yet.
const SHOW_LATEST_TRACK = false;

export default function Portfolio() {
	return (
		<main className={`site-page ${styles.portfolio}`}>
			<section className={`${styles.introduction} reveal reveal-from-bottom reveal-offset-24 reveal-0`} aria-labelledby="intro-title">
				<div className={styles.introCopy}>
					<h1 id="intro-title">I&apos;m <NameUnderline>David Daniliuc</NameUnderline>,<br />a cs student into building systems & making <span className={styles.typedEnd}>music;</span></h1>
				</div>
				<nav className={styles.headerLinks} aria-label="Social links">
					<ExternalLink href="https://github.com/vicdenz/" label="GitHub"><LinkIcon name="github" /></ExternalLink>
					<ExternalLink href="https://www.linkedin.com/in/david-daniliuc/" label="LinkedIn"><LinkIcon name="linkedin" /></ExternalLink>
					<a href="mailto:david.daniliuc24@gmail.com" aria-label="Email David Daniliuc"><LinkIcon name="email" /></a>
					<ExternalLink href="https://x.com/daviddaniliuc_" label="X"><LinkIcon name="twitter" /></ExternalLink>
				</nav>
			</section>

			{SHOW_LATEST_TRACK && <LatestTrack />}
			<SectionDivider label="learning" />
			<ExperienceList entries={education} label="Education" reveal="reveal reveal-from-right reveal-offset-24 reveal-100" />
			<SectionDivider delay="late" label="working" />
			<ExperienceList entries={experiences} label="Experience" reveal="reveal reveal-from-right reveal-offset-24 reveal-200" />
			<SectionDivider delay="last" label="building" />
			<ProjectList projects={projects} />
		</main>
	);
}
