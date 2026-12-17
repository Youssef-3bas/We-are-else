import Link from "next/link";
import { notFound } from "next/navigation";
import { content, slugs } from "../content";
import { Arrow, HeroArt, Illustration, Rays, Spark } from "../art";
import { Header } from "../motion";
import { Footer } from "../site";
import Inquiry from "../inquiry";
import { listArticles, listProjects } from "../cms";
import { ArticleRow, ProjectCard } from "../cms-view";

type Props = { params: Promise<{ path?: string[] }> };
const pages = [
  "",
  "contact",
  "book",
  "about",
  "process",
  "services",
  "privacy",
  ...slugs,
];
export const dynamic = "force-dynamic";
async function info(props: Props) {
  const { path = [] } = await props.params;
  const fr = path[0] === "fr",
    page = path.slice(fr ? 1 : 0).join("/");
  if (!pages.includes(page)) notFound();
  const copy = content(fr),
    { t, services } = copy;
  const title = [
    t(
      "Creative Technology Agency for SaaS",
      "Agence créative et technologique SaaS",
    ),
    copy.start,
    copy.book,
    t("About us", "Agence"),
    t("Our Process", "Méthode"),
    "Services",
    t("Privacy Policy", "Confidentialité"),
    ...services.map((s) => s[0]),
  ][pages.indexOf(page)];
  return { ...copy, title, fr, page };
}
export async function generateMetadata(props: Props) {
  const { title, page, fr, services, t } = await info(props);
  return {
    title: page || fr ? title : undefined,
    description:
      services[slugs.indexOf(page)]?.[2] ||
      t(
        `${title} — We Are Else partners with SaaS teams on product design, software development and digital protection.`,
        `${title} — We Are Else accompagne les équipes SaaS en design, développement et protection numérique.`,
      ),
  };
}
export default async function Page(props: Props) {
  const { title, fr, page, t, url, start, book, services, process, faq, nav } =
    await info(props);
  const home = !page,
    index = slugs.indexOf(page),
    form = page === "book" || page === "contact";
  const projects = home ? listProjects() : [];
  const articles = home ? listArticles() : [];
  const primary = (
    <Link className="btn lime" href={url("contact")}>
      {start} <Arrow />
    </Link>
  );
  const heading = (name: string) => (
    <div className="heading">
      <Rays />
      {home ? <h2>{name}</h2> : <h1>{name}</h1>}
      <Rays />
    </div>
  );
  const servicesGrid = (
    <section id="services">
      {heading(t("Our Services", "Nos services"))}
      <div className="grid">
        {services.map(([name, summary], i) => (
          <Link href={url(slugs[i])} key={name}>
            <Illustration i={i} />
            {home ? <h3>{name}</h3> : <h2>{name}</h2>}
            <p>{summary}</p>
          </Link>
        ))}
      </div>
    </section>
  );
  const about = (
    <section className="about">
      <div>
        <Spark />
        {home ? (
          <h2>{t("Why Else?", "Pourquoi Else ?")}</h2>
        ) : (
          <h1>{t("We are Else.", "Nous sommes Else.")}</h1>
        )}
      </div>
      <div>
        <p>
          {t(
            "We’re a remote creative technology agency for SaaS teams. We care as much about the things customers never see as the screens they use every day.",
            "Notre agence créative et technologique accompagne les équipes SaaS à distance. Ce que vos clients ne voient pas compte autant que les écrans qu’ils utilisent chaque jour.",
          )}
        </p>
        {home ? (
          <Link href={url("about")} className="btn">
            {t("About Us", "Notre agence")} <Arrow />
          </Link>
        ) : (
          <p>
            {t(
              "Our name is a reminder to look somewhere else. When a sign-up flow feels slow, the answer might be a shorter form, a faster service or a better way to ask for permission. We bring design, engineering and security to the same conversation.",
              "Notre nom invite à regarder ailleurs. Pour accélérer une inscription, faut-il raccourcir le formulaire, optimiser le service ou revoir les autorisations ? Nous réunissons design, ingénierie et sécurité pour y répondre.",
            )}
          </p>
        )}
      </div>
    </section>
  );
  const steps = (
    <section className="steps">
      {heading(t("How We Work", "Notre méthode"))}
      <div className="grid">
        {process.map(([label, desc], i) => (
          <article key={label}>
            <b>0{i + 1}</b>
            {home ? <h3>{label}</h3> : <h2>{label}</h2>}
            <p>{desc}</p>
          </article>
        ))}
      </div>
      {home && (
        <Link className="btn" href={url("process")}>
          {nav[2][1]} <Arrow />
        </Link>
      )}
    </section>
  );
  const questions = (
    <section id="faq">
      {heading("FAQ")}
      {faq.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
  const privacy = fr
    ? [
        [
          "Vos informations",
          "Lorsque vous envoyez une demande, nous enregistrons vos coordonnées, votre entreprise, votre description et les préférences indiquées. Ne transmettez aucune donnée confidentielle.",
        ],
        [
          "Utilisation",
          "Ces informations servent à répondre à votre demande, préparer un devis ou planifier un appel. Les demandes sont conservées dans notre base de données, accessible depuis un espace privé. Nous ne vendons pas vos données.",
        ],
        [
          "Stockage et droits",
          "Nous conservons les demandes tant que le suivi du projet le nécessite. Votre choix de thème est enregistré dans votre navigateur. Pour accéder à vos informations, les corriger ou demander leur suppression, utilisez le formulaire de contact.",
        ],
      ]
    : [
        [
          "What we collect",
          "When you send a brief or request a call, we store your contact details, company name, message and any project or scheduling preferences you provide. Please leave confidential information out of the form.",
        ],
        [
          "How we use it",
          "We use your information to respond, prepare a quote or arrange a call. Submissions are saved in our site database for review through a private dashboard. We do not sell your data.",
        ],
        [
          "Storage and your choices",
          "We retain inquiries for as long as needed for follow-up and project discussions. Your theme preference is stored locally in your browser. To request access, correction or deletion of an inquiry, use the contact form and identify the email address you submitted.",
        ],
      ];
  return (
    <>
      <Header fr={fr} />
      <main
        id="main"
        lang={fr ? "fr" : "en"}
        className={home ? "home" : "inner"}
      >
        {home && (
          <div className="hero">
            <HeroArt />
            <div className="message">
              <h1>
                {fr ? "La vraie valeur" : "Not Everything"}
                <br />
                {fr ? "est parfois invisible." : "Valuable Is Visible."}
              </h1>
              <p>
                {t(
                  "We’re a creative technology agency that designs, builds,",
                  "Agence créative et technologique, nous concevons,",
                )}
                <br />
                {t(
                  "and secures digital products for SaaS companies.",
                  "développons et protégeons vos produits SaaS.",
                )}
              </p>
              <div className="actions">
                {primary}
                <Link href="#services" className="btn">
                  {t("Our Services", "Nos services")} <Arrow down />
                </Link>
              </div>
            </div>
          </div>
        )}
        {(home || page === "services") && servicesGrid}
        {home && projects.length > 0 && (
          <section className="home-work">
            <div className="section-head">
              <div>
                <span className="eyebrow">Selected work</span>
                <h2>
                  {t("Proof, not promises.", "Des preuves, pas des promesses.")}
                </h2>
              </div>
              <Link className="textlink" href="/work">
                {t("All work", "Tous les projets")}{" "}
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="home-work-grid">
              {projects.slice(0, 2).map((project, i) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={i}
                  headingLevel="h3"
                />
              ))}
            </div>
          </section>
        )}
        {(home || page === "about") && about}
        {page === "about" && (
          <section className="text">
            <h2>{t("One team, end to end.", "Une équipe de bout en bout.")}</h2>
            <p>
              {t(
                "From the first sketch to the first release, you work directly with the people shaping your product. We share prototypes, working software and decisions along the way. At handover you get the design files, source code and documentation your team needs to keep going.",
                "Du premier croquis au lancement, vous travaillez avec les créateurs de votre produit. À la livraison, vous recevez les fichiers de design, le code et la documentation.",
              )}
            </p>
            <Link className="btn" href={url("services")}>
              Services <Arrow />
            </Link>
          </section>
        )}
        {(home || page === "process") && steps}
        {page === "process" && (
          <section className="text">
            <h2>{t("Your first call", "Premier échange")}</h2>
            <p>
              {t(
                "Bring one workflow you want to improve. In 30 minutes we’ll talk through who uses it, what’s getting in their way and how to tell if a change worked. No deck required.",
                "En 30 minutes, explorons un parcours à améliorer, ses utilisateurs, leurs difficultés et les indicateurs de réussite. Aucune présentation nécessaire.",
              )}
            </p>
            <Link href={url("book")} className="btn">
              {book} <Arrow />
            </Link>
          </section>
        )}
        {home && articles.length > 0 && (
          <section className="home-journal">
            <div className="section-head">
              <div>
                <span className="eyebrow">Journal</span>
                <h2>{t("Notes from elsewhere.", "Notes d’ailleurs.")}</h2>
              </div>
              <Link className="textlink" href="/journal">
                {t("All notes", "Tous les articles")}{" "}
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="article-list">
              {articles.slice(0, 3).map((article, i) => (
                <ArticleRow
                  key={article.id}
                  article={article}
                  index={i}
                  headingLevel="h3"
                />
              ))}
            </div>
          </section>
        )}
        {home && questions}
        {index >= 0 && (
          <section className="text detail">
            <Illustration i={index} />
            <h1>{title}</h1>
            <p>{services[index][2]}</p>
            <ul>
              {services[index].slice(3).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <Link href={url("services")} className="btn">
              {t("All Services", "Tous les services")} <Arrow />
            </Link>
          </section>
        )}
        {page === "privacy" && (
          <section className="text privacy">
            <h1>{title}</h1>
            {privacy.map(([q, a]) => (
              <div key={q}>
                <h2>{q}</h2>
                <p>{a}</p>
              </div>
            ))}
          </section>
        )}
        {form && (
          <section>
            {heading(title)}
            <Inquiry fr={fr} booking={page === "book"} />
          </section>
        )}
        {!form && (
          <section className="cta">
            <h2>{t("Let’s build something.", "Créons ensemble.")}</h2>
            <div className="actions">
              {primary}
              <Link className="btn" href={url("book")}>
                {book} <Arrow />
              </Link>
            </div>
          </section>
        )}
      </main>
      <Footer fr={fr} langHref={content(!fr).url(page)} />
    </>
  );
}
