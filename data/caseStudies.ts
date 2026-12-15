import { devProjects, type CaseStudy, type DevProject } from "./projects";

/*
 * Proyectos de /dev que tienen página de case study (/dev/<id>), en el
 * orden de devProjects. Sirve para las rutas, el sitemap y la navegación
 * anterior / siguiente.
 */
export type CaseStudyProject = DevProject & { caseStudy: CaseStudy };

const hasCaseStudy = (project: DevProject): project is CaseStudyProject =>
  project.caseStudy !== undefined;

export const caseStudyProjects: readonly CaseStudyProject[] = (
  devProjects as readonly DevProject[]
).filter(hasCaseStudy);

export function getCaseStudyProject(id: string): CaseStudyProject | undefined {
  return caseStudyProjects.find((project) => project.id === id);
}
