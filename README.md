# We Are Else

Next.js App Router, TypeScript and local SQLite. Use Node.js 24 and npm.

- `npm ci` installs dependencies.
- `npm run dev` serves the site on http://localhost:3000.
- `npm run build` creates a production build. `npm start` serves it.
- After building, `node qa.mjs` exercises the public routes, contact forms, CMS and dashboard in installed Chrome using a temporary database.

## Configuration

Set `ADMIN_PASSWORD` in `.env.local` for local use and in your production host's secret settings for deployment. Use a unique production password. Sign in at `/admin`. Without a password the dashboard is disabled.

Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS address before publishing. It is used for canonical social metadata, `robots.txt` and the sitemap. The local fallback is `http://localhost:3000`.

Deploy to a Node server behind HTTPS with persistent writable storage. Set `DATA_DIR` to a private persistent directory outside the public web root. It defaults to `data/` in the working directory. Back up all of `DATA_DIR` — it contains `inquiries.sqlite` and the uploaded cover images in `uploads/`. Restrict access to the server account. Do not deploy this database to ephemeral storage.

## Inquiries

Review the inbox at `/admin`. Project briefs and requested calls are saved here. Contact the requester by email to agree on a time, then update the status. All times are UTC. Updating the status does not send mail or create calendar events. Use Delete to remove an inquiry.

## Projects and journal

The dashboard manages both content types:

- `/admin/projects` — case studies published at `/work`.
- `/admin/articles` — journal articles published at `/journal`.

Each entry can be saved as a draft, previewed while signed in, published and unpublished. Save a cover image (JPG, PNG, WebP, GIF or AVIF, maximum 6 MB) or leave it empty for the branded typographic treatment. Article and project bodies use Markdown, including headings, lists, tables, links, blockquotes, images and code. Raw HTML is not rendered.

Public project and article pages are rendered on request, so publishing is immediate. Draft previews are available at `/preview/project/[id]` and `/preview/article/[id]` and require the dashboard password. Removing an entry deletes its local cover file.

CMS entries are written in English, which is the site's primary language selected for launch. The surrounding interface also has a French version at `/fr`.

## Content and structure

The English homepage is `/` and the French version is `/fr`. Shared interface copy is in `app/content.ts`; page layouts and additional copy are in `app/[[...path]]/page.tsx`. The supplied SVG is in `public/logo.svg`, with the viewBox cropped to remove blank margins.

Before publishing, confirm the contact address, privacy text, retention practice and deployment domain. Add case studies only when approved work is available.
