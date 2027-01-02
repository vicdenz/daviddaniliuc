// Site colours for the Savi Split diagrams. Kept out of the client module so
// server components get the values, not a client reference.
export const colors = {
	ink: "#18283b",
	text: "#05090d",
	muted: "#536174",
	quiet: "#7a8594",
	rule: "rgba(24, 40, 59, 0.2)",
	paper: "#faf8f0",
	card: "#ffffff",
	/** The figure panel behind every diagram (--cs-panel-solid). */
	panel: "#fbfaf4",
	blue: "#2457d6",
	blueSoft: "#e4ebfb",
	red: "#a13f38",
	redSoft: "#f6e4e1",
	green: "#2f6b45",
	greenSoft: "#e2efe5",
} as const;
