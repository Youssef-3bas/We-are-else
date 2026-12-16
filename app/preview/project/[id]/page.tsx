import { notFound, redirect } from "next/navigation";
import { projectById } from "../../../cms";
import { ProjectPage } from "../../../cms-view";
import { authorized } from "../../../store";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Project preview",
  robots: { index: false, follow: false },
};
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await authorized())) redirect("/admin");
  const project = projectById(Number((await params).id));
  if (!project) notFound();
  return <ProjectPage project={project} preview />;
}
