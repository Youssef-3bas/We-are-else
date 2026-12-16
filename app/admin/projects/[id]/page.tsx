import { notFound } from "next/navigation";
import { projectById } from "../../../cms";
import { requireAdmin } from "../../../store";
import Editor from "../../editor";

export const dynamic = "force-dynamic";
export default async function EditProject({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const project = projectById(id);
  if (!project) notFound();
  return <Editor type="project" record={project} />;
}
