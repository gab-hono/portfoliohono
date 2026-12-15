import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CaseStudyView from "@/components/case-study/CaseStudyView";
import { caseStudyProjects, getCaseStudyProject } from "@/data/caseStudies";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

/*
 * /dev/<id>: una página por proyecto con caseStudy (data/projects.ts).
 * Estática: generateStaticParams lista los ids y dynamicParams = false
 * devuelve 404 para cualquier otro. El locale lo da el layout.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudyProjects.map((project) => ({ slug: project.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getCaseStudyProject(slug);
  if (!hasLocale(routing.locales, locale) || !project) notFound();

  const t = await getTranslations({ locale, namespace: "Projects" });
  const tPage = await getTranslations({ locale, namespace: "CaseStudy" });
  const key = (k: string) => `${project.id}.${k}` as Parameters<typeof t>[0];

  return {
    title: tPage("metadataTitle", { title: t(key("title")) }),
    description: t(key("caseStudy.lead")),
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { locale, slug } = await params;
  const project = getCaseStudyProject(slug);
  if (!hasLocale(routing.locales, locale) || !project) notFound();
  setRequestLocale(locale);

  return (
    <div data-theme="dev" className="bg-theme text-foreground min-h-dvh">
      <Header discipline="dev" />
      <main className="font-mono">
        <CaseStudyView project={project} />
      </main>
      <Footer />
    </div>
  );
}
