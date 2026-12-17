import Link from "next/link";
import { formatDate, listProjects } from "../../cms";
import { setContentStatus } from "../../actions";
import { requireAdmin } from "../../store";
import DeleteButton from "../delete";
import SubmitButton from "../submit-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Projects" };

export default async function Projects({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  await requireAdmin();
  const projects = listProjects(true);
  const query = await searchParams;
  return (
    <section>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Projects</span>
          <h1>Case studies.</h1>
          <p>Draft, preview and publish the work you want the world to see.</p>
        </div>
        <Link className="btn lime" href="/admin/projects/new">
          New project +
        </Link>
      </div>
      {(query.saved || query.deleted) && (
        <p className="admin-notice" role="status" aria-live="polite">
          {query.saved ? "Project saved." : "Project deleted."}
        </p>
      )}
      {!projects.length && (
        <div className="admin-empty">
          <p>No projects yet. Your first case study starts here.</p>
          <Link className="btn lime" href="/admin/projects/new">
            Create a project
          </Link>
        </div>
      )}
      <div className="admin-list">
        {projects.map((project) => (
          <article className="admin-entry" key={project.id}>
            <div className="admin-thumb">
              {project.cover ? (
                <img
                  src={project.cover}
                  alt=""
                  width={240}
                  height={180}
                  loading="lazy"
                />
              ) : (
                <span>{project.title.slice(0, 1)}</span>
              )}
            </div>
            <div className="admin-entry-body">
              <div className="admin-entry-meta">
                <span className={`admin-status ${project.status}`}>
                  {project.status}
                </span>
                <span>Updated {formatDate(project.updated_at)}</span>
              </div>
              <h2>
                <Link href={`/admin/projects/${project.id}`}>
                  {project.title}
                </Link>
              </h2>
              <p>{project.summary}</p>
            </div>
            <div className="admin-entry-actions">
              <Link className="textlink" href={`/admin/projects/${project.id}`}>
                Edit
              </Link>
              <Link
                className="textlink"
                href={`/preview/project/${project.id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Preview <span aria-hidden="true">↗</span>
              </Link>
              {project.status === "published" && (
                <Link
                  className="textlink"
                  href={`/work/${project.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View <span aria-hidden="true">↗</span>
                </Link>
              )}
              <form action={setContentStatus}>
                <input type="hidden" name="type" value="project" />
                <input type="hidden" name="id" value={project.id} />
                <input
                  type="hidden"
                  name="status"
                  value={project.status === "published" ? "draft" : "published"}
                />
                <SubmitButton className="textlink" pendingLabel="Saving…">
                  {project.status === "published" ? "Unpublish" : "Publish"}
                </SubmitButton>
              </form>
              <DeleteButton
                type="project"
                id={project.id}
                title={project.title}
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
