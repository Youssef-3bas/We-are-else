import Link from "next/link";
import { formatDate, listArticles, readTime } from "../../cms";
import { setContentStatus } from "../../actions";
import { requireAdmin } from "../../store";
import DeleteButton from "../delete";
import SubmitButton from "../submit-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Articles" };

export default async function Articles({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  await requireAdmin();
  const articles = listArticles(true);
  const query = await searchParams;
  return (
    <section>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Journal</span>
          <h1>Field notes.</h1>
          <p>Write, edit and publish articles for the journal.</p>
        </div>
        <Link className="btn lime" href="/admin/articles/new">
          New article +
        </Link>
      </div>
      {(query.saved || query.deleted) && (
        <p className="admin-notice" role="status" aria-live="polite">
          {query.saved ? "Article saved." : "Article deleted."}
        </p>
      )}
      {!articles.length && (
        <div className="admin-empty">
          <p>No articles yet. Write the first note.</p>
          <Link className="btn lime" href="/admin/articles/new">
            Create an article
          </Link>
        </div>
      )}
      <div className="admin-list">
        {articles.map((article) => (
          <article className="admin-entry" key={article.id}>
            <div className="admin-thumb">
              {article.cover ? (
                <img
                  src={article.cover}
                  alt=""
                  width={240}
                  height={180}
                  loading="lazy"
                />
              ) : (
                <span>{article.title.slice(0, 1)}</span>
              )}
            </div>
            <div className="admin-entry-body">
              <div className="admin-entry-meta">
                <span className={`admin-status ${article.status}`}>
                  {article.status}
                </span>
                <span>
                  {formatDate(article.published_at || article.updated_at)} ·{" "}
                  {readTime(article.body)}&nbsp;min&nbsp;read
                </span>
              </div>
              <h2>
                <Link href={`/admin/articles/${article.id}`}>
                  {article.title}
                </Link>
              </h2>
              <p>{article.excerpt}</p>
            </div>
            <div className="admin-entry-actions">
              <Link className="textlink" href={`/admin/articles/${article.id}`}>
                Edit
              </Link>
              <Link
                className="textlink"
                href={`/preview/article/${article.id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Preview <span aria-hidden="true">↗</span>
              </Link>
              {article.status === "published" && (
                <Link
                  className="textlink"
                  href={`/journal/${article.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View <span aria-hidden="true">↗</span>
                </Link>
              )}
              <form action={setContentStatus}>
                <input type="hidden" name="type" value="article" />
                <input type="hidden" name="id" value={article.id} />
                <input
                  type="hidden"
                  name="status"
                  value={article.status === "published" ? "draft" : "published"}
                />
                <SubmitButton className="textlink" pendingLabel="Saving…">
                  {article.status === "published" ? "Unpublish" : "Publish"}
                </SubmitButton>
              </form>
              <DeleteButton
                type="article"
                id={article.id}
                title={article.title}
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
