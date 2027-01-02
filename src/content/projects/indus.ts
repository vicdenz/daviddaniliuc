import type { CaseStudyMeta, CaseStudySection, Shot } from "@/components/case-study/types";

export const indusMeta: CaseStudyMeta = {
	title: "Indus",
	period: "July 2025 to December 2026",
	summary: "Indus is a stock and crypto research website with AI explanations. It began at a hackathon, got rebuilt on Kubernetes and Kafka, and now runs on one server. This is how that went, including the parts that didn't work.",
	tagline: "A stock research website that began at a hackathon, got rebuilt on Kubernetes and Kafka, and now runs on one server. This is how that went, including the parts that didn't work.",
	details: [
		{ label: "People", value: "Aryan Aggarwal, David Daniliuc, Reyab Saluja" },
		{ label: "Began as", value: "A hackathon project, July 2025" },
		{ label: "My part", value: "The current version: the website, the Rails and Rust services, and the servers they run on" },
		{ label: "Stack", value: "React, TypeScript, Ruby on Rails, Rust, PostgreSQL, Valkey, Docker, Terraform, AWS, Gemini" },
	],
};

export const indusSections: readonly CaseStudySection[] = [
	{ id: "overview", title: "What it is" },
	{ id: "first-version", title: "The first version" },
	{ id: "rewrite", title: "The plan in August" },
	{ id: "launch-day", title: "Launch day" },
	{ id: "kafka", title: "Two weeks of Kafka" },
	{ id: "one-server", title: "Moving to one server", children: [{ id: "smaller-database", title: "Asking for a smaller database" }] },
	{ id: "reports", title: "The reports didn't work and the tests passed", children: [{ id: "live-prices", title: "Live prices had a similar problem" }] },
	{ id: "ai", title: "What gets checked in an AI answer" },
	{ id: "status", title: "Where it is now" },
];

export const shots = {
	home: {
		src: "/previews/tryindus.webp",
		width: 1280,
		height: 800,
		alt: "The Indus home page: the headline Financial intelligence, in context, on a dark background, with Start researching and Explore an example buttons.",
		wide: true,
	},
} satisfies Record<string, Shot>;
