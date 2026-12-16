import { notFound } from "next/navigation";
import { ArticlePage } from "../../cms-view";
import { articleBySlug } from "../../cms";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const article = articleBySlug((await params).slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      images: article.cover ? [article.cover] : undefined,
      publishedTime: article.published_at || undefined,
    },
  };
}
export default async function Article({ params }: Props) {
  const article = articleBySlug((await params).slug);
  if (!article) notFound();
  return <ArticlePage article={article} />;
}
