import Link from "next/link";

import Waveform from "@/components/Waveform";
import { formatTime } from "@/lib/format-time";
import { featuredTrack } from "@/lib/music";

import styles from "./Portfolio.module.css";
import SectionDivider from "./SectionDivider";

export default function LatestTrack() {
	const { title, durationSeconds, waveform, href } = featuredTrack;

	return (
		<>
			<SectionDivider label="listening" />
			<section className="reveal reveal-from-right reveal-offset-24 reveal-100" aria-label="Music">
				<Link className={styles.latestTrack} href={href} aria-label={`Open ${title} in the music player`}>
					<span className={styles.latestTrackPlay}>
						<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="m8.5 5.8 9.5 6.2-9.5 6.2V5.8Z" /></svg>
					</span>
					<span>
						<span className={styles.latestTrackLabel}>latest track</span>
						<span className={styles.latestTrackTitle}>{title}</span>
					</span>
					<Waveform className={styles.latestTrackWave} bars={waveform} />
					<span className={styles.latestTrackTime}>{formatTime(durationSeconds)}</span>
				</Link>
			</section>
		</>
	);
}
