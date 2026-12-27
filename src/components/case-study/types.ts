export type Shot = {
	src: string;
	width: number;
	height: number;
	alt: string;
	wide?: boolean;
};

export type CaseStudySection = {
	id: string;
	title: string;
	children?: readonly { id: string; title: string }[];
};

export type CaseStudyMeta = {
	title: string;
	period: string;
	/** Full summary, used for the page description. */
	summary: string;
	/** One sentence under the title. */
	tagline: string;
	/** Up to four headline numbers, each already stated in the article. */
	stats?: readonly { value: string; label: string }[];
	details: readonly { label: string; value: string }[];
};
