// Reduces each local MP3 to the bar heights drawn by the music player.
// Run after adding or replacing a song. Needs ffmpeg.
import { execFileSync } from "node:child_process";
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const barCount = 100;
const sampleRate = 4000;
const root = fileURLToPath(new URL("..", import.meta.url));
const audioDirectory = process.env.AUDIO_SOURCE_DIR ?? join(root, "private/audio");
const tracks = JSON.parse(readFileSync(join(root, "private/audio/tracks.json"), "utf8"));

const waveforms = Object.fromEntries(tracks.map(({ id, filename }) => {
	const file = join(audioDirectory, filename);
	const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", String(sampleRate), "-f", "s16le", "-"], { maxBuffer: 2 ** 28 });
	const samples = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
	const loudness = Array.from({ length: barCount }, (_, bar) => {
		const slice = samples.subarray(Math.floor(bar * samples.length / barCount), Math.floor((bar + 1) * samples.length / barCount));
		return Math.sqrt(slice.reduce((sum, sample) => sum + sample ** 2, 0) / slice.length);
	});
	const loudest = Math.max(...loudness);
	// The file size lets check:audio notice a replaced song.
	return [id, { bytes: statSync(file).size, bars: loudness.map((value) => Math.round(value / loudest * 100)) }];
}));

const entries = Object.entries(waveforms).map(([id, waveform]) => `\t${JSON.stringify(id)}: ${JSON.stringify(waveform)}`);
writeFileSync(join(root, "src/content/waveforms.json"), `{\n${entries.join(",\n")}\n}\n`);
console.log(`Wrote waveforms for ${tracks.length} songs.`);
