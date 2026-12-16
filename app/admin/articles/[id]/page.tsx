import { notFound } from "next/navigation";
import { articleById } from "../../../cms";
import { requireAdmin } from "../../../store";
import Editor from "../../editor";

export const dynamic = "force-dynamic";
export default async function EditArticle({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const article = articleById(id);
  if (!article) notFound();
  return <Editor type="article" record={article} />;
}
