import waveforms from "@/content/waveforms.json";

import tracks from "../../private/audio/tracks.json";

export type MusicTrack = {
	title: string;
	demo?: boolean;
	source: string;
	durationSeconds: number;
	/** Loudness per bar, 0-100. */
	waveform: readonly number[];
};

const waveformFor = (id: string): readonly number[] => (waveforms as Record<string, { bars: number[] }>)[id]?.bars ?? [];

export const audioTracks = tracks;

// Only display metadata and playback endpoints are passed to the browser.
export const musicTracks: readonly MusicTrack[] = tracks.map(({ id, title, demo, durationSeconds }) => ({
	title, demo, durationSeconds, waveform: waveformFor(id), source: `/api/audio/${encodeURIComponent(id)}`,
}));

// A missing, unknown or repeated ?track= value falls back to the first track.
export function initialTrackIndex(trackId: string | string[] | undefined) {
	return Math.max(tracks.findIndex(({ id }) => id === trackId), 0);
}

// The home page strip features the first song in the manifest.
export const featuredTrack = {
	title: tracks[0].title,
	durationSeconds: tracks[0].durationSeconds,
	waveform: waveformFor(tracks[0].id),
	href: `/music?track=${encodeURIComponent(tracks[0].id)}`,
};
