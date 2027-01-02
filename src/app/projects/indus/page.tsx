import type { Metadata } from "next";

import CaseStudyLayout from "@/components/case-study/CaseStudyLayout";
import IndusArticle from "@/components/case-study/indus/IndusArticle";
import { indusMeta, indusSections } from "@/content/projects/indus";

export const metadata: Metadata = {
	title: "Indus — David Daniliuc",
	description: indusMeta.summary,
};

export default function IndusPage() {
	return (
		<CaseStudyLayout meta={indusMeta} sections={indusSections}>
			<IndusArticle />
		</CaseStudyLayout>
	);
}
