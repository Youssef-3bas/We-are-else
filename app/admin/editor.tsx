"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { saveArticle, saveProject, type ContentState } from "../actions";
import type { Article, Project } from "../cms";

const initialState: ContentState = { error: "" };

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export default function Editor({
  type,
  record,
}: {
  type: "project" | "article";
  record: Project | Article | null;
}) {
  const [state, action, pending] = useActionState(
    type === "project" ? saveProject : saveArticle,
    initialState,
  );
  const [dirty, setDirty] = useState(false);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state.error) {
      setDirty(true);
      errorRef.current?.focus();
    }
  }, [state]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const [title, setTitle] = useState(record?.title || "");
  const [slug, setSlug] = useState(record?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(record?.slug));
  const project = type === "project" ? (record as Project | null) : null;
  const article = type === "article" ? (record as Article | null) : null;
  const cover = project?.cover || article?.cover || "";
  const list = type === "project" ? "/admin/projects" : "/admin/articles";
  const noun = type === "project" ? "project" : "article";
  const values = state.values ?? {
    title: record?.title ?? "",
    slug: record?.slug ?? "",
    summary: project?.summary ?? article?.excerpt ?? "",
    client: project?.client ?? "",
    year: project?.year ?? "",
    services: project?.services ?? "",
    body: record?.body ?? "",
    removeCover: false,
  };
  const published = record?.status === "published";
  return (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">
            {record ? "Edit" : "New"} {noun}
          </span>
          <h1>{record ? record.title : `Write a ${noun}.`}</h1>
          <p>
            {published
              ? "Changes go live as soon as you save."
              : "Save a draft or publish when it is ready."}
          </p>
        </div>
        <div className="admin-head-actions">
          {record && (
            <Link
              className="textlink"
              href={`/preview/${type}/${record.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Preview <span aria-hidden="true">↗</span>
            </Link>
          )}
          <Link className="textlink" href={list}>
            Back to {noun}s
          </Link>
        </div>
      </div>
      <form
        action={action}
        className="panel admin-form"
        onChange={() => setDirty(true)}
        onSubmit={() => setDirty(false)}
      >
        <input type="hidden" name="id" value={record?.id || ""} />
        <label className="full">
          Title
          <input
            name="title"
            required
            maxLength={160}
            autoComplete="off"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (!slugTouched) setSlug(slugify(event.target.value));
            }}
          />
        </label>
        <label className="full">
          Slug
          <input
            name="slug"
            required
            maxLength={80}
            autoComplete="off"
            spellCheck={false}
            value={slug}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            title="Lowercase letters, numbers and hyphens"
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(slugify(event.target.value));
            }}
          />
          <small>
            Public address: /{type === "project" ? "work" : "journal"}/
            {slug || "your-slug"}
          </small>
        </label>
        <label className="full">
          {type === "project" ? "Summary" : "Excerpt"}
          <textarea
            name={type === "project" ? "summary" : "excerpt"}
            required
            maxLength={600}
            rows={3}
            defaultValue={values.summary}
          />
        </label>
        {type === "project" ? (
          <>
            <label>
              Client
              <input
                name="client"
                maxLength={160}
                autoComplete="off"
                defaultValue={values.client}
              />
            </label>
            <label>
              Year
              <input
                name="year"
                maxLength={20}
                inputMode="numeric"
                autoComplete="off"
                defaultValue={values.year}
              />
            </label>
            <label className="full">
              Services
              <input
                name="services"
                maxLength={300}
                autoComplete="off"
                defaultValue={values.services}
                placeholder="e.g. Product design, SaaS build, security review…"
              />
            </label>
          </>
        ) : null}
        <label className="full">
          Body
          <textarea
            name="body"
            required
            rows={18}
            maxLength={50000}
            defaultValue={values.body}
          />
          <small>
            Markdown is supported: headings, lists, links, quotes, images and
            code.
          </small>
        </label>
        <div className="admin-cover full">
          <label>
            Cover image
            <input
              type="file"
              name="cover"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            />
            <small>JPG, PNG, WebP, GIF or AVIF. Maximum 6&nbsp;MB.</small>
          </label>
          {cover && (
            <div className="admin-cover-preview">
              <img
                src={cover}
                alt="Current cover"
                width={400}
                height={300}
                loading="lazy"
              />
              <label className="admin-check">
                <input
                  type="checkbox"
                  name="removeCover"
                  defaultChecked={values.removeCover}
                />{" "}
                Remove current cover
              </label>
            </div>
          )}
        </div>
        {state.error && (
          <p
            ref={errorRef}
            tabIndex={-1}
            role="alert"
            className="admin-error full"
          >
            {state.error}
          </p>
        )}
        <div className="admin-form-actions full">
          <button
            className="btn"
            name="intent"
            value="draft"
            disabled={pending}
          >
            {published ? "Unpublish & save" : "Save draft"}
          </button>
          <button
            className="btn lime"
            name="intent"
            value="publish"
            disabled={pending}
          >
            {pending ? "Saving…" : published ? "Save changes" : "Publish"}
          </button>
        </div>
      </form>
    </>
  );
}
