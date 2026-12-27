import type { Metadata } from "next";

import CaseStudyLayout from "@/components/case-study/CaseStudyLayout";
import StudyUpArticle from "@/components/case-study/study-up/StudyUpArticle";
import { studyUpMeta, studyUpSections } from "@/content/projects/studyUp";

export const metadata: Metadata = {
	title: "StudyUp — David Daniliuc",
	description: studyUpMeta.summary,
};

export default function StudyUpPage() {
	return (
		<CaseStudyLayout meta={studyUpMeta} sections={studyUpSections}>
			<StudyUpArticle />
		</CaseStudyLayout>
	);
}
