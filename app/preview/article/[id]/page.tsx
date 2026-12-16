import { notFound, redirect } from "next/navigation";
import { articleById } from "../../../cms";
import { ArticlePage } from "../../../cms-view";
import { authorized } from "../../../store";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Article preview",
  robots: { index: false, follow: false },
};
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await authorized())) redirect("/admin");
  const article = articleById(Number((await params).id));
  if (!article) notFound();
  return <ArticlePage article={article} preview />;
}
