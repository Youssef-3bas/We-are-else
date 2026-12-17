import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Arrow, Spark } from "./art";
import { Header } from "./motion";
import { Footer } from "./site";
import { formatDate, readTime, type Article, type Project } from "./cms";

function Markdown({ body }: { body: string }) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a({ href, children }) {
            const external = Boolean(href?.startsWith("http"));
            return (
              <a
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                {children}
              </a>
            );
          },
          h1({ children }) {
            return <h2>{children}</h2>;
          },
          img({ src, alt }) {
            return (
              <img src={src} alt={alt || ""} loading="lazy" decoding="async" />
            );
          },
        }}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}

function PreviewBar({
  backHref,
  label,
  draft,
}: {
  backHref: string;
  label: string;
  draft: boolean;
}) {
  return (
    <div className="preview-bar">
      <span>
        <b>{draft ? "Draft preview" : "Published preview"}</b> · {label}
      </span>
      <Link href={backHref}>
        Back to editor <span aria-hidden="true">↗</span>
      </Link>
    </div>
  );
}

function CmsCta() {
  return (
    <section className="cta cms-cta">
      <h2>Have a product in mind?</h2>
      <div className="actions">
        <Link className="btn lime" href="/contact">
          Start a Project <Arrow />
        </Link>
        <Link className="btn" href="/book">
          Book a Call <Arrow />
        </Link>
      </div>
    </section>
  );
}

export function ProjectCard({
  project,
  index,
  headingLevel = "h2",
}: {
  project: Project;
  index: number;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <Link
      className={`work-card work-card-${index % 3}`}
      href={`/work/${project.slug}`}
    >
      <div className={`work-card-visual ${project.cover ? "has-cover" : ""}`}>
        {project.cover ? (
          <img
            src={project.cover}
            alt=""
            width={1200}
            height={900}
            loading="lazy"
          />
        ) : (
          <div className="work-card-fallback">
            <Spark />
            <b>{String(index + 1).padStart(2, "0")}</b>
          </div>
        )}
      </div>
      <div className="work-card-meta">
        <span>{project.client || "Case study"}</span>
        {project.year && <span>{project.year}</span>}
      </div>
      <Heading>{project.title}</Heading>
      <p>{project.summary}</p>
      <span className="textlink">
        Read case study <span aria-hidden="true">↗</span>
      </span>
    </Link>
  );
}

export function ArticleRow({
  article,
  index,
  headingLevel = "h2",
}: {
  article: Article;
  index: number;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <Link className="article-row" href={`/journal/${article.slug}`}>
      <span className="article-number">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div>
        <div className="article-meta">
          {formatDate(article.published_at || article.created_at)} ·{" "}
          {readTime(article.body)}&nbsp;min&nbsp;read
        </div>
        <Heading>{article.title}</Heading>
        <p>{article.excerpt}</p>
      </div>
      <span className="article-arrow">
        <Arrow />
      </span>
    </Link>
  );
}

export function WorkIndex({ projects }: { projects: Project[] }) {
  return (
    <>
      <Header fr={false} />
      <main id="main" className="inner cms">
        <section className="cms-head">
          <span className="eyebrow">Selected work</span>
          <h1>
            Proof,
            <br />
            not promises.
          </h1>
          <p>
            Case studies from SaaS teams we design, build and protect with. We
            publish client work only after it ships and the client approves it.
          </p>
        </section>
        {projects.length ? (
          <section className="work-grid">
            {projects.map((project, i) => (
              <ProjectCard key={project.id} project={project} index={i} />
            ))}
          </section>
        ) : (
          <section className="cms-empty">
            <Spark />
            <div>
              <span className="eyebrow">Work in progress</span>
              <h2>Nothing to show here yet.</h2>
              <p>
                This is where approved case studies will live. In the meantime,
                take a look at how we approach a product.
              </p>
              <div className="actions">
                <Link className="btn lime" href="/process">
                  Our Process <Arrow />
                </Link>
                <Link className="btn" href="/contact">
                  Start a Project <Arrow />
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer fr={false} langHref="/fr" />
    </>
  );
}

export function JournalIndex({ articles }: { articles: Article[] }) {
  return (
    <>
      <Header fr={false} />
      <main id="main" className="inner cms">
        <section className="cms-head">
          <span className="eyebrow">Journal</span>
          <h1>
            Notes from
            <br />
            somewhere else.
          </h1>
          <p>
            Practical thinking on product design, engineering and digital
            protection for SaaS teams. No trend reports, no filler.
          </p>
        </section>
        {articles.length ? (
          <section className="article-list">
            {articles.map((article, i) => (
              <ArticleRow key={article.id} article={article} index={i} />
            ))}
          </section>
        ) : (
          <section className="cms-empty">
            <Spark />
            <div>
              <span className="eyebrow">First notes soon</span>
              <h2>No articles yet.</h2>
              <p>
                We publish when we have something useful to say. The first notes
                will appear here as soon as they are ready.
              </p>
              <div className="actions">
                <Link className="btn lime" href="/contact">
                  Start a Conversation <Arrow />
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer fr={false} langHref="/fr" />
    </>
  );
}

export function ProjectPage({
  project,
  preview,
}: {
  project: Project;
  preview?: boolean;
}) {
  return (
    <>
      {preview && (
        <PreviewBar
          backHref={`/admin/projects/${project.id}`}
          label={project.title}
          draft={project.status === "draft"}
        />
      )}
      <Header fr={false} />
      <main id="main" className="inner cms">
        <article className="cms-article">
          <div className="cms-kicker">
            <span>Case study</span>
            <span>{project.year || formatDate(project.published_at)}</span>
          </div>
          <h1>{project.title}</h1>
          <p className="cms-lede">{project.summary}</p>
          <div className="cms-facts">
            <div>
              <span>Client</span>
              <b>{project.client || "—"}</b>
            </div>
            <div>
              <span>Year</span>
              <b>{project.year || "—"}</b>
            </div>
            <div>
              <span>Services</span>
              <b>{project.services || "—"}</b>
            </div>
          </div>
          {project.cover && (
            <img
              className="cms-cover"
              src={project.cover}
              alt={`${project.title} cover`}
              width={1200}
              height={900}
              fetchPriority="high"
            />
          )}
          <Markdown body={project.body} />
        </article>
        <CmsCta />
      </main>
      <Footer fr={false} langHref="/fr" />
    </>
  );
}

export function ArticlePage({
  article,
  preview,
}: {
  article: Article;
  preview?: boolean;
}) {
  return (
    <>
      {preview && (
        <PreviewBar
          backHref={`/admin/articles/${article.id}`}
          label={article.title}
          draft={article.status === "draft"}
        />
      )}
      <Header fr={false} />
      <main id="main" className="inner cms">
        <article className="cms-article journal-article">
          <div className="cms-kicker">
            <span>Journal</span>
            <span>
              {formatDate(article.published_at || article.created_at)} ·{" "}
              {readTime(article.body)}&nbsp;min&nbsp;read
            </span>
          </div>
          <h1>{article.title}</h1>
          <p className="cms-lede">{article.excerpt}</p>
          {article.cover && (
            <img
              className="cms-cover"
              src={article.cover}
              alt={`${article.title} cover`}
              width={1200}
              height={900}
              fetchPriority="high"
            />
          )}
          <Markdown body={article.body} />
        </article>
        <CmsCta />
      </main>
      <Footer fr={false} langHref="/fr" />
    </>
  );
}
