import Image from "next/image";
import { useTranslations } from "next-intl";
import SectionTitle from "@/components/ui/SectionTitle";
import ExternalLink from "@/components/ui/ExternalLink";
import Dialog from "@/components/ui/Dialog";
import { Link } from "@/i18n/navigation";
import { devProjects } from "@/data/projects";
import { caseStudyProjects } from "@/data/caseStudies";

/*
 * My projects: una fila por proyecto, en el orden de devProjects
 * (maqueta "/dev · lista de proyectos", 15 dic 2026).
 * Fila = miniatura 16:10 · año + etiqueta · título · resumen de una línea ·
 * stack recortado (4 + "+n").
 * Con case study: toda la fila es un link a /dev/<id>, con la píldora lima
 * "Case study →" como señal visible.
 * Sin case study: "Learn more" abre el pop-up (Dialog) de siempre, más los
 * links al sitio y al repo. /dev?project=<id> sigue abriendo ese pop-up.
 * Cada proyecto es un <li> con su <h3>; la miniatura es decorativa (alt="")
 * porque el título y el resumen ya dicen lo que muestra. El nombre accesible
 * del link de la fila es "<título> Case study" (aria-labelledby), no la fila entera.
 */

const SECTIONS = ["s1", "s2", "s3", "s4"] as const;
const STACK_SHOWN = 4;

export default function ProjectsSection() {
  const t = useTranslations("Projects");
  const tPage = useTranslations("DevPage.projects");

  return (
    <section id="projects" aria-labelledby="projects-title" className="mx-auto max-w-6xl px-4 py-12 sm:px-8 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4 border-b border-foreground pb-5">
        <SectionTitle id="projects-title" className="uppercase">
          {tPage("title")}
        </SectionTitle>
        <p className="max-w-md text-small">{tPage("intro", { count: caseStudyProjects.length })}</p>
      </div>

      <ul>
        {devProjects.map((project) => {
          const { id, year, images, stack, links } = project;
          const cover = images[0];
          const titleId = `project-${id}`;
          const hasCaseStudy = "caseStudy" in project && Boolean(project.caseStudy);

          // Mismo cast que antes: TypeScript no relaciona el id de un proyecto
          // con las claves de ESE proyecto ("correlated unions").
          const key = (k: string) => `${id}.${k}` as Parameters<typeof t>[0];
          const stackLine =
            stack.slice(0, STACK_SHOWN).join(" · ") +
            (stack.length > STACK_SHOWN ? ` · +${stack.length - STACK_SHOWN}` : "");

          const content = (
            <>
              <Image
                src={cover.src}
                alt=""
                placeholder="blur"
                sizes="(min-width: 640px) 16rem, 100vw"
                className="aspect-16/10 w-full max-w-64 flex-[1_1_12rem] border border-line object-cover"
              />
              <div className="flex flex-[999_1_22rem] flex-col gap-2">
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-small">
                  <span>{year}</span>
                  <span
                    className={`rounded-full border px-2.5 text-[0.7rem] tracking-wider uppercase ${
                      hasCaseStudy ? "border-foreground" : "border-dashed border-foreground"
                    }`}
                  >
                    {t(key("tag"))}
                  </span>
                </p>
                <h3 id={titleId} className="font-display text-title">
                  {t(key("title"))}
                </h3>
                <p className="max-w-prose text-body">{t(key("summary"))}</p>
                <p className="text-small opacity-85">{stackLine}</p>
              </div>
            </>
          );

          if (hasCaseStudy) {
            return (
              <li key={id} className="border-b border-line">
                <Link
                  href={`/dev/${id}`}
                  aria-labelledby={`${titleId} ${titleId}-cta`}
                  className="group flex flex-wrap items-center gap-x-8 gap-y-5 py-6"
                >
                  {content}
                  <span id={`${titleId}-cta`} className="inline-flex min-h-11 flex-none items-center rounded-full bg-(--lime) px-5 font-bold text-(--blue) group-hover:underline">
                    {tPage("caseStudy")} →
                  </span>
                </Link>
              </li>
            );
          }

          const altOf = (alt: string) => t(key(`alt.${alt}`));
          const dialogTitleId = `dialog-${id}`;

          return (
            <li key={id} className="flex flex-wrap items-center gap-x-8 gap-y-5 border-b border-line py-6">
              {content}
              <ul className="flex flex-none flex-wrap items-center gap-x-5 gap-y-2 text-body">
                <li>
                  <Dialog
                    trigger={tPage("learnMore")}
                    triggerClassName="min-h-11 rounded-full border border-foreground px-5"
                    closeLabel={tPage("close")}
                    titleId={dialogTitleId}
                    deepLinkId={id}
                  >
                    <SectionTitle id={dialogTitleId}>{t(key("title"))}</SectionTitle>

                    {/* Fila de imágenes con scroll horizontal. tabIndex: recorrible con las flechas del teclado. */}
                    <ul tabIndex={0} className="flex snap-x gap-4 overflow-x-auto pb-2">
                      {images.map((image) => (
                        <li key={image.alt} className="shrink-0 snap-start">
                          <Image src={image.src} alt={altOf(image.alt)} sizes="40rem" className="h-64 w-auto sm:h-80" />
                        </li>
                      ))}
                    </ul>

                    <p className="max-w-prose text-body">{t(key("description"))}</p>

                    <div className="flex max-w-prose flex-col gap-4 text-body">
                      {SECTIONS.map((section) => (
                        <p key={section}>
                          <strong>{t(key(`learnMore.${section}.title`))}</strong>{" "}
                          {t.rich(key(`learnMore.${section}.body`), {
                            cite: (chunks) => <cite>{chunks}</cite>,
                          })}
                        </p>
                      ))}
                    </div>
                  </Dialog>
                </li>
                <li>
                  <ExternalLink href={links.site}>{tPage("site")}</ExternalLink>
                </li>
                <li>
                  <ExternalLink href={links.repo}>{tPage("repo")}</ExternalLink>
                </li>
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
