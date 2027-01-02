import type { CaseStudyMeta, CaseStudySection, Shot } from "@/components/case-study/types";

export const studyUpMeta: CaseStudyMeta = {
	title: "StudyUp",
	period: "June 2025, then 2026",
	summary: "StudyUp is a study app with an AI tutor that my team built in an afternoon at the Lovable x Roam International Hackathon. What worked, what was fake, and what has happened to it since.",
	tagline: "A study app with an AI tutor that my team built in an afternoon at a hackathon. This is what worked, what was fake, and what has happened to it since.",
	details: [
		{ label: "Team", value: "My team, including Reyab Saluja" },
		{ label: "Event", value: "Lovable x Roam International Hackathon, co-hosted by UTMIST, June 14, 2025" },
		{ label: "My part", value: "On the team at the hackathon, then the 2026 cleanup" },
		{ label: "Stack", value: "React, TypeScript, Vite, Supabase, Gemini" },
	],
};

export const studyUpSections: readonly CaseStudySection[] = [
	{ id: "overview", title: "What we made" },
	{ id: "names", title: "Three names in one afternoon" },
	{ id: "tutor", title: "The tutor that only knew the file names" },
	{ id: "buttons", title: "The parts that were for show" },
	{ id: "cleanup", title: "Thirteen months later" },
	{ id: "database", title: "The database that goes missing" },
];

export const shots = {
	homeToday: {
		src: "/previews/study-up.webp",
		width: 1280,
		height: 800,
		alt: "StudyUp's home page: the line Turn your coursework into clarity, next to a Calculus II course page with two assignments and one uploaded reading.",
		wide: true,
	},
} satisfies Record<string, Shot>;
