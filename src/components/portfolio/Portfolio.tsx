import { education, experiences, projects } from "@/content/portfolio";
import SocialLinks from "@/components/SocialLinks";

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
					<SocialLinks />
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
