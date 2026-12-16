import type { MetadataRoute } from "next";
import { listArticles, listProjects } from "./cms";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const pages = [
    "",
    "work",
    "services",
    "process",
    "about",
    "journal",
    "contact",
    "book",
    "privacy",
    "product-design",
    "product-build",
    "product-secure",
    "product-growth",
  ].map((path) => ({
    url: `${base}/${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.8,
  }));
  const projects = listProjects().map((project) => ({
    url: `${base}/work/${project.slug}`,
    lastModified: new Date(project.updated_at.replace(" ", "T") + "Z"),
    changeFrequency: "yearly" as const,
    priority: 0.7,
  }));
  const articles = listArticles().map((article) => ({
    url: `${base}/journal/${article.slug}`,
    lastModified: new Date(article.updated_at.replace(" ", "T") + "Z"),
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));
  return [...pages, ...projects, ...articles];
}
