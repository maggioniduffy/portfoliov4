import type { Metadata, Viewport } from "next";
import { CaseStudy } from "@/components/projects/CaseStudy";
import { CASE_STUDIES, type CaseStudySlug } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

// Only these slugs exist (dynamicParams is off in the root layout as well).
export const dynamicParams = false;
export const generateStaticParams = () => CASE_STUDIES.map((slug) => ({ slug }));
export const viewport: Viewport = { themeColor: "#eef1ec" };

type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).slug as CaseStudySlug);

export default async function CaseStudyPage({ params }: Props) {
  return <CaseStudy slug={(await params).slug as CaseStudySlug} />;
}
