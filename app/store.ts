import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, signature, verifyAdminCookie } from "./auth";

export { ADMIN_COOKIE, signature, verifyAdminCookie };

export function database() {
  const dir = process.env.DATA_DIR || "data";
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(join(dir, "inquiries.sqlite"));
  db.exec(`CREATE TABLE IF NOT EXISTS inbox (
 id INTEGER PRIMARY KEY, received TEXT DEFAULT CURRENT_TIMESTAMP,
 status TEXT DEFAULT 'New', type TEXT, email TEXT, details TEXT);
 CREATE TABLE IF NOT EXISTS projects (
 id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
 summary TEXT NOT NULL, client TEXT DEFAULT '', year TEXT DEFAULT '',
 services TEXT DEFAULT '', body TEXT NOT NULL, cover TEXT DEFAULT '',
 status TEXT NOT NULL DEFAULT 'draft', created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT DEFAULT CURRENT_TIMESTAMP, published_at TEXT);
 CREATE TABLE IF NOT EXISTS articles (
 id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
 excerpt TEXT NOT NULL, body TEXT NOT NULL, cover TEXT DEFAULT '',
 status TEXT NOT NULL DEFAULT 'draft', created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT DEFAULT CURRENT_TIMESTAMP, published_at TEXT);
 CREATE INDEX IF NOT EXISTS projects_status ON projects(status, published_at);
 CREATE INDEX IF NOT EXISTS articles_status ON articles(status, published_at);`);
  return db;
}
export async function authorized() {
  return verifyAdminCookie((await cookies()).get(ADMIN_COOKIE)?.value);
}
export async function requireAdmin(options?: { redirect?: boolean }) {
  const ok = await authorized();
  if (!ok && options?.redirect !== false) redirect("/admin");
  return ok;
}
