import { database } from "./store";

export type Status = "draft" | "published";
export type Project = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  client: string;
  year: string;
  services: string;
  body: string;
  cover: string;
  status: Status;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};
export type Article = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover: string;
  status: Status;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};
type Row = Record<string, unknown>;

function text(row: Row, key: string) {
  const value = row[key];
  return value == null ? "" : String(value);
}
function project(row: Row): Project {
  return {
    id: Number(row.id),
    slug: text(row, "slug"),
    title: text(row, "title"),
    summary: text(row, "summary"),
    client: text(row, "client"),
    year: text(row, "year"),
    services: text(row, "services"),
    body: text(row, "body"),
    cover: text(row, "cover"),
    status: row.status === "published" ? "published" : "draft",
    created_at: text(row, "created_at"),
    updated_at: text(row, "updated_at"),
    published_at: row.published_at ? String(row.published_at) : null,
  };
}
function article(row: Row): Article {
  return {
    id: Number(row.id),
    slug: text(row, "slug"),
    title: text(row, "title"),
    excerpt: text(row, "excerpt"),
    body: text(row, "body"),
    cover: text(row, "cover"),
    status: row.status === "published" ? "published" : "draft",
    created_at: text(row, "created_at"),
    updated_at: text(row, "updated_at"),
    published_at: row.published_at ? String(row.published_at) : null,
  };
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value.replace(" ", "T") + "Z");
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
export function formatDateTime(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value.replace(" ", "T") + "Z");
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(date);
}
export function readTime(body: string) {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function listProjects(includeDrafts = false): Project[] {
  const db = database();
  try {
    const where = includeDrafts ? "" : "WHERE status = 'published'";
    return (
      db
        .prepare(
          `SELECT * FROM projects ${where} ORDER BY COALESCE(published_at, updated_at) DESC, id DESC`,
        )
        .all() as Row[]
    ).map(project);
  } finally {
    db.close();
  }
}
export function listArticles(includeDrafts = false): Article[] {
  const db = database();
  try {
    const where = includeDrafts ? "" : "WHERE status = 'published'";
    return (
      db
        .prepare(
          `SELECT * FROM articles ${where} ORDER BY COALESCE(published_at, updated_at) DESC, id DESC`,
        )
        .all() as Row[]
    ).map(article);
  } finally {
    db.close();
  }
}
export function projectBySlug(slug: string): Project | null {
  const db = database();
  try {
    const row = db
      .prepare("SELECT * FROM projects WHERE slug = ? AND status = 'published'")
      .get(slug) as Row | undefined;
    return row ? project(row) : null;
  } finally {
    db.close();
  }
}
export function articleBySlug(slug: string): Article | null {
  const db = database();
  try {
    const row = db
      .prepare("SELECT * FROM articles WHERE slug = ? AND status = 'published'")
      .get(slug) as Row | undefined;
    return row ? article(row) : null;
  } finally {
    db.close();
  }
}
export function projectById(id: number): Project | null {
  const db = database();
  try {
    const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(id) as
      Row | undefined;
    return row ? project(row) : null;
  } finally {
    db.close();
  }
}
export function articleById(id: number): Article | null {
  const db = database();
  try {
    const row = db.prepare("SELECT * FROM articles WHERE id = ?").get(id) as
      Row | undefined;
    return row ? article(row) : null;
  } finally {
    db.close();
  }
}
