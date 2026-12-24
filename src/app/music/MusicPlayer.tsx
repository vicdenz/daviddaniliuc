"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import NameUnderline from "@/components/portfolio/NameUnderline";
import shared from "@/components/portfolio/Portfolio.module.css";
import SectionDivider from "@/components/portfolio/SectionDivider";
import Waveform from "@/components/Waveform";
import { AudioPlaybackRecovery, renewAudioSession } from "@/lib/audio-playback";
import { formatTime } from "@/lib/format-time";
import type { MusicTrack } from "@/lib/music";

import styles from "./music.module.css";

// Some browsers stop buffering on a dropped connection without firing an
// error, so a long wait for data while playing is treated as a failed load.
const stallTimeoutMs = 15_000;

function hasMediaSession() {
	return typeof navigator !== "undefined" && "mediaSession" in navigator;
}

function syncPositionState(audio: HTMLAudioElement) {
	if (!hasMediaSession() || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
	try {
		navigator.mediaSession.setPositionState?.({
			duration: audio.duration,
			position: Math.min(audio.currentTime, audio.duration),
			playbackRate: audio.playbackRate,
		});
	} catch {
		// Position state is optional; an invalid or unsupported update is ignored.
	}
}

const markBarCount = 9;

/** Shrinks a song's waveform to a few bars, used as its logo in the track list. */
function markBars(waveform: readonly number[]) {
	const size = waveform.length / markBarCount;
	const bars = Array.from({ length: waveform.length ? markBarCount : 0 }, (_, index) => {
		const part = waveform.slice(Math.floor(index * size), Math.max(Math.floor((index + 1) * size), Math.floor(index * size) + 1));
		return part.reduce((sum, bar) => sum + bar, 0) / part.length;
	});
	const loudest = Math.max(...bars, 1);
	return bars.map((bar) => Math.round((bar / loudest) * 100));
}

type PlayerIconName = "previous" | "play" | "pause" | "next";

function PlayerIcon({ name }: { name: PlayerIconName }) {
	const paths = {
		previous: <><path d="M6.5 5v14" /><path d="m17.5 7-6 5 6 5V7Z" fill="currentColor" stroke="none" /></>,
		play: <path d="m8.5 5.8 9.5 6.2-9.5 6.2V5.8Z" fill="currentColor" stroke="none" />,
		pause: <><path d="M9 6v12" /><path d="M15 6v12" /></>,
		next: <><path d="M17.5 5v14" /><path d="m6.5 7 6 5-6 5V7Z" fill="currentColor" stroke="none" /></>,
	}[name];

	return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{paths}</svg>;
}

export default function MusicPlayer({ musicTracks, initialTrack }: { musicTracks: readonly MusicTrack[]; initialTrack: number }) {
	const audioRef = useRef<HTMLAudioElement>(null);
	const progressRef = useRef<HTMLInputElement>(null);
	const playbackIntent = useRef(false);
	// True while a playing song is held silent during a scrub, so releasing it plays on.
	const heldByScrub = useRef(false);
	const seekKeyDown = useRef(false);
	const scrubbing = useRef(false);
	const stallTimer = useRef<number | undefined>(undefined);
	const mediaActions = useRef<{
		play: () => void; pause: () => void; move: (step: number) => void; seek: (time: number) => void;
	}>({ play() {}, pause() {}, move() {}, seek() {} });
	const [recovery] = useState(() => new AudioPlaybackRecovery());
	const [sessionReady, setSessionReady] = useState(false);
	const [sessionAttempt, setSessionAttempt] = useState(0);
	const [activeTrack, setActiveTrack] = useState(initialTrack);
	const [isPlaying, setIsPlaying] = useState(false);
	const [playbackError, setPlaybackError] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [scrubTime, setScrubTime] = useState<number | null>(null);
	const [duration, setDuration] = useState(musicTracks[initialTrack].durationSeconds);
	const track = musicTracks[activeTrack];

	// A ?track= link only picks the starting song, so the address bar settles on /music.
	// Keep the existing state: Next.js needs it to restore this entry on back/forward.
	useEffect(() => {
		const url = new URL(window.location.href);
		if (!url.searchParams.has("track")) return;
		url.searchParams.delete("track");
		window.history.replaceState(window.history.state, "", url);
	}, []);

	useEffect(() => {
		const controller = new AbortController();
		let inFlight = false;
		let established = false;
		let failures = 0;
		let retry: number | undefined;
		const refreshSession = async () => {
			// Hidden tabs skip renewal unless music is playing in the background.
			if ((document.visibilityState !== "visible" && !playbackIntent.current) || inFlight) return;
			inFlight = true;
			window.clearTimeout(retry);
			try {
				await renewAudioSession(controller.signal);
				if (!controller.signal.aborted) {
					setSessionReady(true);
					if (!established) setPlaybackError(false);
					established = true;
					failures = 0;
				}
			} catch {
				if (!controller.signal.aborted) {
					failures += 1;
					if (!established && failures >= 3) {
						playbackIntent.current = false;
						setIsPlaying(false);
						setPlaybackError(true);
					}
					retry = window.setTimeout(() => void refreshSession(), Math.min(1000 * 2 ** failures, 30_000));
				}
			} finally {
				inFlight = false;
			}
		};
		void refreshSession();
		const interval = window.setInterval(() => void refreshSession(), 30 * 60 * 1000);
		const onVisible = () => void refreshSession();
		document.addEventListener("visibilitychange", onVisible);
		return () => {
			controller.abort();
			window.clearInterval(interval);
			window.clearTimeout(retry);
			recovery.cancel();
			document.removeEventListener("visibilitychange", onVisible);
		};
	}, [recovery, sessionAttempt]);

	const clearStallWatch = useCallback(() => {
		window.clearTimeout(stallTimer.current);
		stallTimer.current = undefined;
	}, []);
	useEffect(() => clearStallWatch, [clearStallWatch]);

	const handlePlayRejection = useCallback((error: unknown) => {
		if (error instanceof DOMException && error.name === "AbortError") return;
		if (error instanceof DOMException && error.name === "NotAllowedError") {
			playbackIntent.current = false;
			setIsPlaying(false);
			return;
		}
		// Media errors also trigger onError, where a retry can recover playback.
		if (!audioRef.current?.error) {
			playbackIntent.current = false;
			setIsPlaying(false);
			setPlaybackError(true);
		}
	}, []);
	const startPlayback = useCallback((audio: HTMLAudioElement) => {
		playbackIntent.current = true;
		setIsPlaying(true);
		setPlaybackError(false);
		recovery.play(audio, () => playbackIntent.current, handlePlayRejection);
	}, [recovery, handlePlayRejection]);

	useEffect(() => {
		const audio = audioRef.current;
		if (!sessionReady || !audio || audio.getAttribute("src") === track.source) return;
		audio.setAttribute("src", track.source);
		audio.load();
		if (playbackIntent.current) startPlayback(audio);
	}, [sessionReady, track.source, startPlayback]);

	const requestPlayback = (audio: HTMLAudioElement) => {
		if (!sessionReady) {
			// Retry the session immediately; the source effect starts playback once it is ready.
			playbackIntent.current = true;
			setIsPlaying(true);
			setPlaybackError(false);
			setSessionAttempt((attempt) => attempt + 1);
			return;
		}
		recovery.succeeded();
		if (audio.error) {
			recovery.rememberTime(audio.currentTime);
			audio.load();
		}
		startPlayback(audio);
	};
	const pausePlayback = useCallback((audio: HTMLAudioElement) => {
		heldByScrub.current = false;
		playbackIntent.current = false;
		clearStallWatch();
		recovery.cancel();
		audio.pause();
		setIsPlaying(false);
	}, [clearStallWatch, recovery]);
	// Silences a playing song during a scrub. A paused song is never held, so it stays paused.
	const holdPlayback = () => {
		const audio = audioRef.current;
		if (!audio || !playbackIntent.current) return;
		pausePlayback(audio);
		heldByScrub.current = true;
		setIsPlaying(true);
	};
	const releaseHold = () => {
		const audio = audioRef.current;
		if (!audio || !heldByScrub.current) return;
		heldByScrub.current = false;
		// Dropped at the very end, the song is over. Playing would restart it.
		if (recovery.resumeTime === undefined && audio.currentTime >= audio.duration) setIsPlaying(false);
		else requestPlayback(audio);
	};
	// Only the play control starts a song. Seeking keeps it playing or paused; changing songs pauses it.
	const selectTrack = (index: number) => {
		const audio = audioRef.current;
		if (!audio) return;
		pausePlayback(audio);
		scrubbing.current = false;
		setScrubTime(null);
		if (index === activeTrack) return;
		recovery.reset();
		setPlaybackError(false);
		setActiveTrack(index);
		setDuration(musicTracks[index].durationSeconds);
		setCurrentTime(0);
		if (sessionReady) {
			audio.setAttribute("src", musicTracks[index].source);
			audio.load();
		}
	};

	// Past either end of the list this stays on the same song, which still pauses it.
	const moveTrack = (step: number) => {
		selectTrack(Math.min(Math.max(activeTrack + step, 0), musicTracks.length - 1));
	};
	const handleTrackEnd = () => {
		recovery.cancel();
		clearStallWatch();
		playbackIntent.current = false;
		setIsPlaying(false);
	};
	const togglePlayback = () => {
		const audio = audioRef.current;
		if (!audio) return;
		if (playbackIntent.current || heldByScrub.current) pausePlayback(audio);
		else requestPlayback(audio);
	};

	const displayTime = scrubTime ?? currentTime;
	const progress = duration ? (displayTime / duration) * 100 : 0;
	const progressStyle = { "--track-progress": `${progress}%` } as CSSProperties;
	const syncDuration = (audio: HTMLAudioElement) => {
		if (Number.isFinite(audio.duration) && audio.duration > 0) setDuration(audio.duration);
		syncPositionState(audio);
	};
	const handlePlaybackError = () => {
		const audio = audioRef.current;
		clearStallWatch();
		if (!audio || !sessionReady) return;
		recovery.retry(audio, renewAudioSession, () => {
			if (playbackIntent.current) startPlayback(audio);
		}, () => {
			playbackIntent.current = false;
			setIsPlaying(false);
			setPlaybackError(true);
		});
	};
	const watchForStall = () => {
		const audio = audioRef.current;
		if (!audio || !playbackIntent.current || stallTimer.current !== undefined) return;
		stallTimer.current = window.setTimeout(() => {
			stallTimer.current = undefined;
			if (playbackIntent.current && !audio.paused && audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
				handlePlaybackError();
			}
		}, stallTimeoutMs);
	};
	const seek = (nextTime: number) => {
		const audio = audioRef.current;
		setScrubTime(null);
		if (!audio || !Number.isFinite(nextTime)) return;
		const clampedTime = Math.min(Math.max(nextTime, 0), duration);
		if (recovery.resumeTime !== undefined) recovery.resumeTime = clampedTime;
		else audio.currentTime = clampedTime;
		setCurrentTime(clampedTime);
		// A held-down key keeps seeking, so wait for its release.
		if (!seekKeyDown.current) releaseHold();
	};

	// React's onChange fires for every input event, so dragging only previews the
	// position. The native change event fires on release (and on each keyboard
	// step), which is when the audio actually seeks.
	useEffect(() => {
		const input = progressRef.current;
		if (!input) return;
		const commit = () => {
			// After a swipe turns into a page scroll, browsers still fire change when the finger lifts.
			if (!scrubbing.current) return;
			scrubbing.current = false;
			mediaActions.current.seek(input.valueAsNumber);
		};
		input.addEventListener("change", commit);
		return () => input.removeEventListener("change", commit);
	}, []);

	useEffect(() => {
		mediaActions.current = {
			play: () => {
				const audio = audioRef.current;
				if (audio && !playbackIntent.current && !heldByScrub.current) requestPlayback(audio);
			},
			pause: () => {
				const audio = audioRef.current;
				if (audio && (playbackIntent.current || heldByScrub.current)) pausePlayback(audio);
			},
			move: moveTrack,
			seek,
		};
	});
	useEffect(() => {
		if (!hasMediaSession()) return;
		const session = navigator.mediaSession;
		const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
			["play", () => mediaActions.current.play()],
			["pause", () => mediaActions.current.pause()],
			["previoustrack", () => mediaActions.current.move(-1)],
			["nexttrack", () => mediaActions.current.move(1)],
			["seekto", (details) => {
				if (details.seekTime !== undefined) mediaActions.current.seek(details.seekTime);
			}],
		];
		for (const [action, handler] of handlers) {
			try {
				session.setActionHandler(action, handler);
			} catch {
				// The browser does not support this action.
			}
		}
		return () => {
			for (const [action] of handlers) {
				try {
					session.setActionHandler(action, null);
				} catch {
					// The browser does not support this action.
				}
			}
			session.metadata = null;
			session.playbackState = "none";
		};
	}, []);
	useEffect(() => {
		if (hasMediaSession()) navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: "David Daniliuc" });
	}, [track.title]);
	useEffect(() => {
		if (hasMediaSession()) navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
	}, [isPlaying]);

	return (
		<main className={`site-page ${shared.portfolio} ${styles.music}`}>
			<header className={`${shared.introduction} ${styles.header} reveal reveal-from-bottom reveal-offset-24 reveal-0`}>
				<h1>My <NameUnderline>music</NameUnderline>;</h1>
				<nav className={shared.projectLinks} aria-label="Back"><Link href="/">Back home</Link></nav>
			</header>

			<SectionDivider label="playing" />
			<section className={`${shared.index} reveal reveal-from-right reveal-offset-24 reveal-100`} aria-label="Music player">
				<audio
					ref={audioRef}
					preload="metadata"
					onLoadedMetadata={(event) => {
						syncDuration(event.currentTarget);
						recovery.restoreTime(event.currentTarget);
					}}
					onDurationChange={(event) => syncDuration(event.currentTarget)}
					onTimeUpdate={(event) => setCurrentTime(recovery.resumeTime ?? event.currentTarget.currentTime)}
					onSeeked={(event) => {
						setCurrentTime(recovery.resumeTime ?? event.currentTarget.currentTime);
						syncPositionState(event.currentTarget);
					}}
					onWaiting={watchForStall}
					onStalled={watchForStall}
					onPlaying={(event) => {
						// Ignore an event queued just before a scrub paused the song.
						if (event.currentTarget.paused) return;
						clearStallWatch();
						playbackIntent.current = true;
						recovery.succeeded();
						setIsPlaying(true);
						setPlaybackError(false);
						syncPositionState(event.currentTarget);
					}}
					onPause={(event) => {
						// Ignore pause events queued by an older source or a failed load.
						if (!event.currentTarget.paused || event.currentTarget.error) return;
						clearStallWatch();
						playbackIntent.current = false;
						recovery.cancel();
						if (!heldByScrub.current) setIsPlaying(false);
						syncPositionState(event.currentTarget);
					}}
					onEnded={handleTrackEnd}
					onError={handlePlaybackError}
				/>

				<div className={`${shared.entryCopy} ${styles.readout}`}>
					<p className={shared.entryHeading}>
						<span aria-live="polite">{track.title}</span>
						<span className={`${shared.entryMeta} ${styles.time}`}>
							<span className={shared.entryMetaSeparator}> · </span>
							{track.demo && "[demo] · "}{formatTime(displayTime)} / {formatTime(duration, true)}
						</span>
					</p>
					<div className={styles.transport}>
						<button type="button" onClick={() => moveTrack(-1)} aria-label="Previous track"><PlayerIcon name="previous" /></button>
						<button className={styles.playButton} type="button" onClick={togglePlayback} aria-label={isPlaying ? "Pause" : "Play"}><PlayerIcon name={isPlaying ? "pause" : "play"} /></button>
						<button type="button" onClick={() => moveTrack(1)} aria-label="Next track"><PlayerIcon name="next" /></button>
					</div>
				</div>

				<label className={styles.progress} style={progressStyle}>
					<span className="sr-only">Track position</span>
					<Waveform className={styles.waveform} bars={track.waveform} />
					<Waveform className={`${styles.waveform} ${styles.waveformPlayed}`} bars={track.waveform} />
					<input
						ref={progressRef}
						type="range"
						min="0"
						max={duration}
						step="0.01"
						disabled={!sessionReady}
						value={Math.min(displayTime, duration)}
						aria-valuetext={`${formatTime(displayTime)} of ${formatTime(duration, true)}`}
						onChange={(event) => {
							// React also calls this for the native change event, which the effect above handles.
							if (event.nativeEvent.type !== "input") return;
							scrubbing.current = true;
							holdPlayback();
							setScrubTime(event.currentTarget.valueAsNumber);
						}}
						onKeyDown={() => { seekKeyDown.current = true; }}
						onKeyUp={() => {
							seekKeyDown.current = false;
							releaseHold();
						}}
						onBlur={() => {
							seekKeyDown.current = false;
							releaseHold();
						}}
						// A page scroll or other interruption is not a seek: carry on from the old position.
						onPointerCancel={() => {
							scrubbing.current = false;
							setScrubTime(null);
							releaseHold();
						}}
					/>
				</label>
				<div className={styles.playbackStatus}>
					{playbackError && <span className={styles.playbackError} role="alert">an error occurred</span>}
				</div>
			</section>

			<SectionDivider delay="late" label="tracks" />
			<section className={`${shared.index} reveal reveal-from-right reveal-offset-24 reveal-200`} aria-label="Tracks">
				<ol className={styles.trackList}>
					{musicTracks.map((track, index) => (
						<li className={`${shared.entry} ${shared.organizationEntry}`} key={track.source}>
							<button className={`${shared.entryCopy} ${styles.track}`} type="button" onClick={() => selectTrack(index)} aria-label={`Select ${track.title}`} aria-current={index === activeTrack ? "true" : undefined}>
								<span className={shared.organizationLogo}><Waveform className={styles.trackMark} bars={markBars(track.waveform)} /></span>
								<span className={shared.entryHeading}>
									<span className={shared.entryTitle}>{track.title}</span>
									<span className={shared.entryMeta}>
										<span className={shared.entryMetaSeparator}> · </span>
										{track.demo && "[demo] · "}{formatTime(track.durationSeconds, true)}
									</span>
								</span>
							</button>
						</li>
					))}
				</ol>
			</section>
		</main>
	);
}
