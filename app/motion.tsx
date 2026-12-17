"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "./art";
import { content } from "./content";
export function Effects() {
  const pathname = usePathname();
  const cursorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    root.lang = pathname.split("/")[1] === "fr" ? "fr" : "en";
    const saved = localStorage.getItem("theme");
    root.classList.toggle("dark", saved === "dark");
    root.classList.toggle("light", saved === "light");
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
            e.target.animate(
              [
                { opacity: 0.25, translate: "0 20px" },
                { opacity: 1, translate: "0 0" },
              ],
              { duration: 450, easing: "ease-out" },
            );
          observer.unobserve(e.target);
        }
      }),
    );
    document
      .querySelectorAll("main section")
      .forEach((el) => observer.observe(el));
    const cursor = cursorRef.current;
    const interactive =
      'a, button, summary, label, input, textarea, select, [role="button"]';
    const textInput =
      'input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';
    const disabledSel = ':disabled, [aria-disabled="true"]';
    function pointer(e: PointerEvent) {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (cursor) {
        cursor.style.translate = `${e.clientX - 2}px ${e.clientY - 1}px`;
        cursor.dataset.visible = "true";
        const target = e.target instanceof Element ? e.target : null;
        cursor.dataset.hover = target?.closest(interactive) ? "true" : "false";
        cursor.dataset.text = target?.closest(textInput) ? "true" : "false";
        cursor.dataset.disabled = target?.closest(disabledSel)
          ? "true"
          : "false";
      }
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      root.style.setProperty(
        "--look",
        (e.clientX / innerWidth - 1) * 10 + "px",
      );
      root.style.setProperty(
        "--up",
        (e.clientY / innerHeight - 0.5) * 10 + "px",
      );
    }
    function hide() {
      if (cursor) {
        cursor.dataset.visible = "false";
        cursor.dataset.down = "false";
      }
    }
    function down(e: PointerEvent) {
      if (cursor && (e.pointerType === "mouse" || e.pointerType === "pen"))
        cursor.dataset.down = "true";
    }
    function up() {
      if (cursor) cursor.dataset.down = "false";
    }
    window.addEventListener("pointermove", pointer, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    root.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      root.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, [pathname]);
  return <div ref={cursorRef} className="cursor" aria-hidden="true" />;
}
export function Header({ fr }: { fr: boolean }) {
  const { nav, url, t } = content(fr);
  const [open, set] = useState(false);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <Link href={url()} onClick={() => set(false)}>
        <img
          className="logo"
          src="/logo.svg"
          alt="We Are Else"
          width={299}
          height={200}
          fetchPriority="high"
        />
      </Link>
      <nav
        id="site-nav"
        aria-label={t("Primary", "Navigation principale")}
        className={open ? "open" : ""}
      >
        {nav.map(([slug, name]) => (
          <Link
            key={slug}
            href={slug === "#faq" ? url() + slug : url(slug)}
            onClick={() => set(false)}
          >
            {name}
          </Link>
        ))}
      </nav>
      <Link
        className="btn lime"
        href={url("contact")}
        onClick={() => set(false)}
      >
        {t("Let’s Talk", "Contact")} <Arrow />
      </Link>
      <button
        className="menu"
        aria-label={
          open
            ? t("Close menu", "Fermer le menu")
            : t("Open menu", "Ouvrir le menu")
        }
        aria-controls="site-nav"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {open ? "×" : "☰"}
      </button>
    </header>
  );
}
export function Theme({ fr }: { fr: boolean }) {
  const [dark, set] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const saved = localStorage.getItem("theme");
      const isDark = saved ? saved === "dark" : media.matches;
      set(isDark);
      document.documentElement.classList.toggle("dark", saved === "dark");
      document.documentElement.classList.toggle("light", saved === "light");
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return (
    <button
      onClick={() => {
        const next = !dark;
        document.documentElement.classList.toggle("dark", next);
        document.documentElement.classList.toggle("light", !next);
        localStorage.setItem("theme", next ? "dark" : "light");
        set(next);
      }}
    >
      {dark
        ? fr
          ? "Mode clair"
          : "Light mode"
        : fr
          ? "Mode sombre"
          : "Dark mode"}
    </button>
  );
}
