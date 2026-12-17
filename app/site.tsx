import Link from "next/link";
import { content } from "./content";
import { Theme } from "./motion";

export function Footer({ fr, langHref }: { fr: boolean; langHref: string }) {
  const { t, url } = content(fr);
  return (
    <footer>
      <Link href={url()}>
        <img
          className="logo"
          src="/logo.svg"
          alt="We Are Else"
          width={299}
          height={200}
          loading="lazy"
        />
      </Link>
      <span>
        © {new Date().getFullYear()} <span translate="no">We Are Else</span>
      </span>
      <Link href={url("work")}>Work</Link>
      <Link href={url("journal")}>Journal</Link>
      <Link href={url("process")}>{t("Process", "Méthode")}</Link>
      <Link href={url("privacy")}>
        {t("Privacy Policy", "Confidentialité")}
      </Link>
      <Theme fr={fr} />
      <Link href={langHref}>{t("Français", "English")}</Link>
    </footer>
  );
}
