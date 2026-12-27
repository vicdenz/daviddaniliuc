import type { Metadata } from "next";

import CaseStudyLayout from "@/components/case-study/CaseStudyLayout";
import SaviSplitArticle from "@/components/case-study/savi-split/SaviSplitArticle";
import { saviSplitMeta, saviSplitSections } from "@/content/projects/saviSplit";

export const metadata: Metadata = {
	title: "Savi Split — David Daniliuc",
	description: "Savi Split adds shared expenses to Savi Finance: split a payment with anyone, count only your share, and close the debt when a friend pays you back.",
};

export default function SaviSplitPage() {
	return (
		<CaseStudyLayout meta={saviSplitMeta} sections={saviSplitSections}>
			<SaviSplitArticle />
		</CaseStudyLayout>
	);
}
