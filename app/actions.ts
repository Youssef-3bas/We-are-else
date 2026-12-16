"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { authorized, database, signature } from "./store";
import { slugs } from "./content";
import {
  INQUIRY_RATE_LIMIT,
  LOGIN_RATE_LIMIT,
  checkRateLimit,
  consumeRateLimit,
  getClientIp,
  recordRateLimitHit,
  resetRateLimit,
} from "./rate-limit";

const HONEYPOT_FIELD = "website";

function passwordMatches(input: string, expected: string) {
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export type InquiryValues = {
  name: string;
  email: string;
  organization: string;
  tel: string;
  time: string;
  budget: string;
  timeline: string;
  message: string;
  services: string[];
};
export type InquiryState = {
  status: "" | "saved" | "invalid" | "error" | "rate_limited";
  values?: InquiryValues;
};
export type ContentValues = {
  title: string;
  slug: string;
  summary: string;
  client: string;
  year: string;
  services: string;
  body: string;
  removeCover: boolean;
};
export type ContentState = {
  error: string;
  values?: ContentValues;
};

function raw(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

export async function submit(
  _: InquiryState,
  form: FormData,
): Promise<InquiryState> {
  const values: InquiryValues = {
    name: raw(form, "name"),
    email: raw(form, "email"),
    organization: raw(form, "organization"),
    tel: raw(form, "tel"),
    time: raw(form, "time"),
    budget: raw(form, "budget"),
    timeline: raw(form, "timeline"),
    message: raw(form, "message"),
    services: form
      .getAll("service")
      .filter((v): v is string => typeof v === "string"),
  };
  const ip = await getClientIp();
  const limit = consumeRateLimit("inquiry", ip, INQUIRY_RATE_LIMIT);
  if (!limit.allowed) {
    console.warn(
      `[rate-limit] Blocked inquiry submission from ${ip} (retry in ${limit.retryAfterSec}s)`,
    );
    return { status: "rate_limited", values };
  }
  if (raw(form, HONEYPOT_FIELD).trim()) {
    console.warn(
      `[spam] Rejected inquiry submission via hidden field from ${ip}`,
    );
    return { status: "saved" };
  }
  const field = (name: string) => String(form.get(name) || "").trim();
  const type = field("type"),
    email = field("email"),
    message = field("message");
  const names = [
    "name",
    "organization",
    ...(type === "call" ? ["time"] : ["budget", "timeline"]),
  ];
  if (
    !["call", "project"].includes(type) ||
    names.some((n) => !field(n) || field(n).length > 160) ||
    !message ||
    message.length > 4000 ||
    email.length > 160 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    field("tel").length > 160
  )
    return { status: "invalid", values };
  const details: Record<string, string> = Object.fromEntries(
    names.map((n) => [n, field(n)]),
  );
  if (type === "call") {
    if (!(Date.parse(details.time + "Z") > Date.now()))
      return { status: "invalid", values };
    details.time = details.time.replace("T", " ") + " UTC";
  } else {
    details.services = slugs
      .filter((s) => form.getAll("service").includes(s))
      .join(", ");
    if (!details.services) return { status: "invalid", values };
  }
  if (field("tel")) details.phone = field("tel");
  details.message = message;
  try {
    const db = database();
    try {
      db.prepare("INSERT INTO inbox (type,email,details) VALUES (?,?,?)").run(
        type,
        email,
        JSON.stringify(details),
      );
    } finally {
      db.close();
    }
    return { status: "saved" };
  } catch {
    return { status: "error", values };
  }
}
export async function login(_: string, form: FormData) {
  const ip = await getClientIp();
  const limit = checkRateLimit("login", ip, LOGIN_RATE_LIMIT);
  if (!limit.allowed) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    console.warn(
      `[rate-limit] Blocked admin login from ${ip} (retry in ${limit.retryAfterSec}s)`,
    );
    return `Too many failed sign-in attempts. Please wait ${minutes} minute${minutes === 1 ? "" : "s"} and try again.`;
  }
  const expected = process.env.ADMIN_PASSWORD;
  const submitted = raw(form, "password");
  if (!expected || !passwordMatches(submitted, expected)) {
    recordRateLimitHit("login", ip, LOGIN_RATE_LIMIT);
    return "Incorrect password.";
  }
  resetRateLimit("login", ip);
  const until = String(Date.now() + 8 * 3600000);
  (await cookies()).set("else_admin", until + "." + signature(until), {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 8 * 3600,
  });
  redirect("/admin");
}
export async function logout() {
  (await cookies()).set("else_admin", "", { path: "/", maxAge: 0 });
  redirect("/admin");
}
export async function update(form: FormData) {
  if (!(await authorized())) redirect("/admin");
  const id = Number(form.get("id")),
    status = String(form.get("status"));
  if (!["New", "Contacted", "Confirmed", "Closed", "Delete"].includes(status))
    return;
  const db = database();
  try {
    if (status === "Delete") db.prepare("DELETE FROM inbox WHERE id=?").run(id);
    else db.prepare("UPDATE inbox SET status=? WHERE id=?").run(status, id);
  } finally {
    db.close();
  }
  revalidatePath("/admin");
}

const imageTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
const maxCover = 6 * 1024 * 1024;

function clean(form: FormData, name: string, max: number) {
  return String(form.get(name) || "")
    .trim()
    .slice(0, max);
}
function makeSlug(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
function validImage(bytes: Buffer, ext: string) {
  if (ext === "jpg")
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (ext === "png")
    return (
      bytes[0] === 0x89 &&
      bytes.subarray(1, 4).toString("ascii") === "PNG" &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a
    );
  if (ext === "webp")
    return (
      bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
      bytes.subarray(8, 12).toString("ascii") === "WEBP"
    );
  if (ext === "gif") return bytes.subarray(0, 4).toString("ascii") === "GIF8";
  return (
    bytes.subarray(4, 8).toString("ascii") === "ftyp" &&
    ["avif", "avis"].includes(bytes.subarray(8, 12).toString("ascii"))
  );
}
async function uploads() {
  const dir = join(process.env.DATA_DIR || "data", "uploads");
  await mkdir(dir, { recursive: true });
  return dir;
}
async function prepareCover(form: FormData, current: string) {
  const file = form.get("cover");
  if (file instanceof File && file.size) {
    if (file.size > maxCover)
      throw new Error("Cover image must be smaller than 6 MB.");
    const ext = imageTypes[file.type];
    if (!ext) throw new Error("Use a JPG, PNG, WebP, GIF or AVIF cover image.");
    const bytes = Buffer.from(await file.arrayBuffer());
    if (!validImage(bytes, ext))
      throw new Error("That file does not look like a valid image.");
    const name = `${randomUUID()}.${ext}`;
    await writeFile(join(await uploads(), name), bytes);
    return { cover: `/media/${name}`, added: name };
  }
  if (form.get("removeCover") === "on") return { cover: "", added: "" };
  return { cover: current, added: "" };
}
async function removeCover(path: string) {
  const match = /^\/media\/([a-f0-9-]+\.(?:jpg|png|webp|gif|avif))$/.exec(path);
  if (!match) return;
  try {
    await unlink(join(await uploads(), match[1]));
  } catch {
    // A missing file should not block a content update.
  }
}
function refreshContent(type: "project" | "article", slug: string) {
  const base = type === "project" ? "work" : "journal";
  revalidatePath("/");
  revalidatePath(`/${base}`);
  revalidatePath(`/${base}/${slug}`);
  revalidatePath(type === "project" ? "/admin/projects" : "/admin/articles");
}

async function saveContent(
  type: "project" | "article",
  form: FormData,
): Promise<ContentState> {
  if (!(await authorized())) redirect("/admin");
  const id = Number(form.get("id")) || 0;
  const summaryName = type === "project" ? "summary" : "excerpt";
  const values: ContentValues = {
    title: raw(form, "title"),
    slug: raw(form, "slug"),
    summary: raw(form, summaryName),
    client: raw(form, "client"),
    year: raw(form, "year"),
    services: raw(form, "services"),
    body: raw(form, "body"),
    removeCover: form.get("removeCover") === "on",
  };
  const fail = (error: string): ContentState => ({ error, values });
  const title = clean(form, "title", 160);
  const summary = clean(form, summaryName, 600);
  const body = clean(form, "body", 50000);
  const slug = makeSlug(clean(form, "slug", 80) || title);
  const status = form.get("intent") === "publish" ? "published" : "draft";
  if (!title || !summary || !body)
    return fail("Title, summary and body are required.");
  if (!slug) return fail("Add a slug using letters, numbers and hyphens.");
  const table = type === "project" ? "projects" : "articles";
  const db = database();
  let added = "";
  let previous = "";
  try {
    const existing = id
      ? (db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as
          Record<string, unknown> | undefined)
      : undefined;
    if (id && !existing) return fail("That entry no longer exists.");
    if (
      db
        .prepare(`SELECT id FROM ${table} WHERE slug = ? AND id <> ?`)
        .get(slug, id)
    )
      return fail("That slug is already in use. Choose another one.");
    const uploaded = await prepareCover(
      form,
      existing?.cover ? String(existing.cover) : "",
    );
    added = uploaded.added;
    previous = existing?.cover ? String(existing.cover) : "";
    if (type === "project") {
      const client = clean(form, "client", 160);
      const year = clean(form, "year", 20);
      const services = clean(form, "services", 300);
      if (id) {
        db.prepare(
          `UPDATE projects SET title=?, slug=?, summary=?, client=?, year=?, services=?, body=?, cover=?, status=?, updated_at=CURRENT_TIMESTAMP,
           published_at=CASE WHEN ?='published' THEN COALESCE(published_at, CURRENT_TIMESTAMP) ELSE published_at END WHERE id=?`,
        ).run(
          title,
          slug,
          summary,
          client,
          year,
          services,
          body,
          uploaded.cover,
          status,
          status,
          id,
        );
      } else {
        db.prepare(
          `INSERT INTO projects (title, slug, summary, client, year, services, body, cover, status, published_at)
           VALUES (?,?,?,?,?,?,?,?,?,CASE WHEN ?='published' THEN CURRENT_TIMESTAMP ELSE NULL END)`,
        ).run(
          title,
          slug,
          summary,
          client,
          year,
          services,
          body,
          uploaded.cover,
          status,
          status,
        );
      }
    } else {
      if (id) {
        db.prepare(
          `UPDATE articles SET title=?, slug=?, excerpt=?, body=?, cover=?, status=?, updated_at=CURRENT_TIMESTAMP,
           published_at=CASE WHEN ?='published' THEN COALESCE(published_at, CURRENT_TIMESTAMP) ELSE published_at END WHERE id=?`,
        ).run(title, slug, summary, body, uploaded.cover, status, status, id);
      } else {
        db.prepare(
          `INSERT INTO articles (title, slug, excerpt, body, cover, status, published_at)
           VALUES (?,?,?,?,?,?,CASE WHEN ?='published' THEN CURRENT_TIMESTAMP ELSE NULL END)`,
        ).run(title, slug, summary, body, uploaded.cover, status, status);
      }
    }
    if (previous && previous !== uploaded.cover) await removeCover(previous);
    refreshContent(type, slug);
  } catch (error) {
    if (added) await removeCover(`/media/${added}`);
    if (error instanceof Error && error.message.startsWith("That file"))
      return fail(error.message);
    if (error instanceof Error && error.message.includes("UNIQUE"))
      return fail("That slug is already in use. Choose another one.");
    if (error instanceof Error && error.message.includes("smaller"))
      return fail(error.message);
    if (error instanceof Error && error.message.includes("valid image"))
      return fail(error.message);
    if (error instanceof Error && error.message.startsWith("Use a "))
      return fail(error.message);
    return fail("Could not save this entry. Please retry.");
  } finally {
    db.close();
  }
  redirect(
    `${type === "project" ? "/admin/projects" : "/admin/articles"}?saved=1`,
  );
}

export async function saveProject(_: ContentState, form: FormData) {
  return saveContent("project", form);
}
export async function saveArticle(_: ContentState, form: FormData) {
  return saveContent("article", form);
}
export async function setContentStatus(form: FormData) {
  if (!(await authorized())) redirect("/admin");
  const type = form.get("type") === "project" ? "project" : "article";
  const id = Number(form.get("id"));
  const status = form.get("status") === "published" ? "published" : "draft";
  const table = type === "project" ? "projects" : "articles";
  const db = database();
  try {
    const row = db.prepare(`SELECT slug FROM ${table} WHERE id=?`).get(id) as
      { slug: string } | undefined;
    if (!row) return;
    db.prepare(
      `UPDATE ${table} SET status=?, updated_at=CURRENT_TIMESTAMP,
       published_at=CASE WHEN ?='published' THEN COALESCE(published_at, CURRENT_TIMESTAMP) ELSE published_at END WHERE id=?`,
    ).run(status, status, id);
    refreshContent(type, row.slug);
  } finally {
    db.close();
  }
}
export async function deleteContent(form: FormData) {
  if (!(await authorized())) redirect("/admin");
  const type = form.get("type") === "project" ? "project" : "article";
  const id = Number(form.get("id"));
  const table = type === "project" ? "projects" : "articles";
  const db = database();
  try {
    const row = db
      .prepare(`SELECT slug, cover FROM ${table} WHERE id=?`)
      .get(id) as { slug: string; cover: string } | undefined;
    if (!row) return;
    db.prepare(`DELETE FROM ${table} WHERE id=?`).run(id);
    await removeCover(row.cover);
    refreshContent(type, row.slug);
  } finally {
    db.close();
  }
  redirect(
    `${type === "project" ? "/admin/projects" : "/admin/articles"}?deleted=1`,
  );
}
