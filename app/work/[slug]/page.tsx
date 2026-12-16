import { notFound } from "next/navigation";
import { ProjectPage } from "../../cms-view";
import { projectBySlug } from "../../cms";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const project = projectBySlug((await params).slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      type: "article",
      images: project.cover ? [project.cover] : undefined,
      publishedTime: project.published_at || undefined,
    },
  };
}
export default async function Project({ params }: Props) {
  const project = projectBySlug((await params).slug);
  if (!project) notFound();
  return <ProjectPage project={project} />;
}
