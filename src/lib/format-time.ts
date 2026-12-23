export function formatTime(seconds: number, round = false) {
	if (!Number.isFinite(seconds)) return "0:00";
	const wholeSeconds = round ? Math.round(seconds) : Math.floor(seconds);
	const minutes = Math.floor(wholeSeconds / 60);
	return `${minutes}:${(wholeSeconds % 60).toString().padStart(2, "0")}`;
}
