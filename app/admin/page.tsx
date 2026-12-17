import Link from "next/link";
import { formatDateTime } from "../cms";
import { database, requireAdmin } from "../store";
import InquiryStatusForm from "./inquiry-status";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inbox" };

export default async function Admin() {
  if (!(await requireAdmin({ redirect: false }))) return null;
  const db = database();
  const rows = db.prepare("SELECT * FROM inbox ORDER BY id DESC").all();
  const projects = db.prepare("SELECT COUNT(*) AS n FROM projects").get() as {
    n: number;
  };
  const articles = db.prepare("SELECT COUNT(*) AS n FROM articles").get() as {
    n: number;
  };
  db.close();
  const formatCount = new Intl.NumberFormat("en").format;
  return (
    <section>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Inbox</span>
          <h1>New conversations.</h1>
          <p>Project briefs and requested calls land here.</p>
        </div>
        <div className="admin-stats">
          <div>
            <b>{formatCount(rows.length)}</b>
            <span>inquiries</span>
          </div>
          <div>
            <b>{formatCount(projects.n)}</b>
            <span>projects</span>
          </div>
          <div>
            <b>{formatCount(articles.n)}</b>
            <span>articles</span>
          </div>
        </div>
      </div>
      {!rows.length && (
        <div className="admin-empty">
          <p>No inquiries yet. The contact form is ready when you are.</p>
          <Link
            href="/"
            className="btn"
            target="_blank"
            rel="noopener noreferrer"
          >
            View site <span aria-hidden="true">↗</span>
          </Link>
        </div>
      )}
      <div className="admin-inbox">
        {rows.map((row) => (
          <article key={String(row.id)} className="admin-inquiry">
            <div className="admin-inquiry-head">
              <div>
                <span
                  className={`admin-status ${String(row.status).toLowerCase()}`}
                >
                  {String(row.status)}
                </span>
                <span className="admin-date">
                  {formatDateTime(String(row.received))}
                </span>
              </div>
              <span className="admin-type">{String(row.type)}</span>
            </div>
            <a
              className="admin-email"
              href={"mailto:" + encodeURIComponent(String(row.email))}
            >
              {String(row.email)}
            </a>
            <div className="admin-inquiry-details">
              {Object.entries(JSON.parse(String(row.details))).map(([k, v]) => (
                <p key={k}>
                  <b>{k}</b>
                  <span>{String(v)}</span>
                </p>
              ))}
            </div>
            <InquiryStatusForm
              id={String(row.id)}
              email={String(row.email)}
              status={String(row.status)}
              type={String(row.type)}
            />
          </article>
        ))}
      </div>
    </section>
  );
}
