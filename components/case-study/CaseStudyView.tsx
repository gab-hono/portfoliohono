import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import ExternalLink from "@/components/ui/ExternalLink";
import type { ProjectImage } from "@/data/projects";
import { caseStudyProjects, type CaseStudyProject } from "@/data/caseStudies";

/*
 * Contenido de /dev/<id> (maqueta "Case study /dev", 15 dic 2026).
 * Estructura (imágenes, pasos, links) desde data/projects.ts; todo texto
 * desde messages: Projects.<id>.caseStudy (propio del proyecto) y CaseStudy
 * (etiquetas comunes).
 * Paso 3a: versión estática, legible sin JavaScript (todos los pasos en
 * lista, comparación lado a lado). El stepper y el comparador deslizable
 * llegan en el paso 3b, como mejora encima de esta base.
 */

type Props = { project: CaseStudyProject };

const sectionClasses = "border-t border-line py-12 lg:py-16";
const h2Classes = "font-display text-title";

export default function CaseStudyView({ project }: Props) {
  const t = useTranslations("Projects");
  const tCs = useTranslations("CaseStudy");
  const { id, year, stack, links, caseStudy } = project;

  // Mismo cast que en ProjectsSection: TypeScript no relaciona un id con
  // las claves de ESE proyecto ("correlated unions").
  const key = (k: string) => `${id}.${k}` as Parameters<typeof t>[0];
  const text = (k: string) => t(key(k));
  const list = (k: string) => Object.values(t.raw(key(k)) as Record<string, unknown>);
  const alt = (image: ProjectImage) => text(`alt.${image.alt}`);

  const brief = list("caseStudy.brief") as string[];
  const decisions = list("caseStudy.decisions") as { title: string; body: string }[];
  const results = list("caseStudy.results") as { value: string; label: string }[];

  const index = caseStudyProjects.findIndex((p) => p.id === id);
  const previous = index > 0 ? caseStudyProjects[index - 1] : undefined;
  const next = index < caseStudyProjects.length - 1 ? caseStudyProjects[index + 1] : undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      {/* Intro */}
      <section aria-labelledby="cs-title" className="flex flex-col gap-6 py-12 lg:py-20">
        <p className="text-small uppercase tracking-widest">{tCs("eyebrow", { year })}</p>
        <h1 id="cs-title" className="font-display text-display">
          {text("title")}
        </h1>
        <p className="max-w-3xl font-sans text-lead">{text("caseStudy.lead")}</p>
        <dl className="mt-2 flex flex-wrap gap-x-12 gap-y-6 text-small">
          <div className="flex flex-[1_1_14rem] flex-col gap-1">
            <dt className="opacity-75">{tCs("role")}</dt>
            <dd>{text("role")}</dd>
          </div>
          <div className="flex flex-[1_1_14rem] flex-col gap-1">
            <dt className="opacity-75">{tCs("stack")}</dt>
            <dd>{stack.join(", ")}</dd>
          </div>
          <div className="flex flex-[1_1_10rem] flex-col gap-1">
            <dt className="opacity-75">{tCs("links")}</dt>
            <dd className="flex flex-wrap gap-4">
              <ExternalLink href={links.site}>{tCs("site")}</ExternalLink>
              <ExternalLink href={links.repo}>{tCs("repo")}</ExternalLink>
            </dd>
          </div>
        </dl>
      </section>

      {/* Brief: asteriscos lima, guiño a la home */}
      <section aria-labelledby="cs-brief" className={`${sectionClasses} grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16`}>
        <h2 id="cs-brief" className={h2Classes}>{tCs("brief")}</h2>
        <ul className="flex flex-col gap-4 text-body">
          {brief.map((item) => (
            <li key={item} className="flex gap-4">
              <span aria-hidden="true" className="text-(--lime) text-title leading-none">*</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Process */}
      <section aria-labelledby="cs-process" className={`${sectionClasses} flex flex-col gap-10`}>
        <h2 id="cs-process" className={h2Classes}>{tCs("process")}</h2>
        <ol className="flex flex-col gap-16">
          {caseStudy.steps.map((step, i) => (
            <li
              key={step.id}
              className={`grid items-start gap-6 lg:gap-12 ${step.image ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" : ""}`}
            >
              {/* Sin imagen: el texto ocupa el ancho de lectura en vez de una columna estrecha. */}
              <div className={`flex flex-col gap-3 ${step.image ? "" : "max-w-3xl"}`}>
                <p className="text-small opacity-75">
                  <span aria-hidden="true">{String(i + 1).padStart(2, "0")} · </span>
                  {text(`caseStudy.steps.${step.id}.date`)}
                </p>
                <h3 className="font-display text-title">{text(`caseStudy.steps.${step.id}.title`)}</h3>
                <p className="text-body">{text(`caseStudy.steps.${step.id}.body`)}</p>
              </div>
              {step.image && (
                <figure className="flex flex-col gap-2">
                  <Image
                    src={step.image.src}
                    alt={alt(step.image)}
                    placeholder="blur"
                    sizes="(min-width: 1024px) 44rem, 100vw"
                    className="h-auto w-full border border-line"
                  />
                  {step.reconstitution && (
                    <figcaption className="text-small">{tCs("reconstitution")}</figcaption>
                  )}
                </figure>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Before → after (estático; deslizable en el paso 3b) */}
      {caseStudy.compare && (
        <section aria-labelledby="cs-compare" className={`${sectionClasses} flex flex-col gap-8`}>
          <h2 id="cs-compare" className={h2Classes}>{tCs("compare.title")}</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { image: caseStudy.compare.before, label: tCs("compare.before") },
              { image: caseStudy.compare.after, label: tCs("compare.after") },
            ].map(({ image, label }) => (
              <figure key={label} className="flex flex-col gap-2">
                <Image
                  src={image.src}
                  alt={alt(image)}
                  placeholder="blur"
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="h-auto w-full border border-line"
                />
                <figcaption className="text-small">{label}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Decisions */}
      <section aria-labelledby="cs-decisions" className={`${sectionClasses} grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16`}>
        <h2 id="cs-decisions" className={h2Classes}>{tCs("decisions")}</h2>
        <dl className="flex flex-col gap-8 text-body">
          {decisions.map(({ title, body }) => (
            <div key={title} className="flex flex-col gap-2">
              <dt className="font-bold">{title}</dt>
              <dd>{body}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Results */}
      <section aria-labelledby="cs-results" className={`${sectionClasses} flex flex-col gap-8`}>
        <h2 id="cs-results" className={h2Classes}>{tCs("results")}</h2>
        <ul className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
          {results.map(({ value, label }) => (
            <li key={label} className="flex flex-col gap-2 border border-line p-5">
              <span className="font-display text-display leading-none">{value}</span>
              <span className="text-small">{label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Working with AI */}
      <section aria-labelledby="cs-ai" className={`${sectionClasses} grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16`}>
        <h2 id="cs-ai" className={h2Classes}>{tCs("ai.title")}</h2>
        <div className="grid gap-8 text-body xl:grid-cols-3">
          {(["why", "helped", "stopped"] as const).map((part) => (
            <div key={part} className="flex flex-col gap-2">
              <h3 className="font-bold text-(--lime)">{tCs(`ai.${part}`)}</h3>
              <p>{text(`caseStudy.ai.${part}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Navegación */}
      <nav aria-label={tCs("otherProjects")} className={`${sectionClasses} flex flex-wrap justify-between gap-4 text-body`}>
        <Link href="/dev#projects" className="underline decoration-1 underline-offset-4 hover:decoration-2">
          ← {tCs("backToDev")}
        </Link>
        <div className="flex flex-wrap gap-6">
          {previous && (
            <Link href={`/dev/${previous.id}`} className="underline decoration-1 underline-offset-4 hover:decoration-2">
              ← {tCs("previous")}: {t(`${previous.id}.title` as Parameters<typeof t>[0])}
            </Link>
          )}
          {next && (
            <Link href={`/dev/${next.id}`} className="underline decoration-1 underline-offset-4 hover:decoration-2">
              {tCs("next")}: {t(`${next.id}.title` as Parameters<typeof t>[0])} →
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
