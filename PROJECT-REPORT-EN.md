# We Are Else — Full Project Handoff Report

> **Purpose:** A self-contained reference for this project. It is written so it can be handed to another model or agent, or pasted into a new conversation as context.
>
> **Last updated:** December 15, 2026  
> **Status:** Functionally complete. The production build passes and the Playwright suite ends with `Checks passed`.  
> **Project path:** `C:\Users\Admin\Desktop\Projects\we are else`  
> **No Git repository** exists in this folder; all changes are local and uncommitted.

---

## 0. Quick Facts

| Item      | Value                                                              |
| --------- | ------------------------------------------------------------------ |
| Project   | We Are Else                                                        |
| Type      | Marketing site + CMS for a creative technology agency              |
| Audience  | SaaS companies and teams building digital products                 |
| Languages | English (primary) + French (static pages)                          |
| Frontend  | Next.js 16.5.1 App Router + React 19.3 + TypeScript 7              |
| Styling   | Hand-written CSS in `app/style.css` — no Tailwind, no UI kit       |
| Database  | SQLite via Node.js built-in `node:sqlite`                          |
| Content   | Markdown via `react-markdown` + `remark-gfm`                       |
| Dashboard | `/admin` — single password + signed session cookie                 |
| Storage   | `data/inquiries.sqlite` + `data/uploads/`                          |
| Testing   | Playwright 1.66 against a production build, using installed Chrome |
| QA status | Fully passing — `Checks passed`                                    |
| Runtime   | Node.js 24 (required by `node:sqlite`)                             |

---

## 1. Executive Summary

A complete website was built from scratch for **We Are Else**, a creative technology agency. The visual identity is based on the supplied logo rather than a generic template. The site positions the agency as a single partner for designing, building, and protecting SaaS products, with direct copy that avoids marketing hype.

Delivered:

- A complete English site plus a French version of the static pages.
- A rich homepage, service pages, process page, about page, privacy page, contact form, and call-booking flow.
- A full visual system: colors, typography, buttons, cards, original SVG artwork, motion, dark mode, and responsive layouts from 320px to 1440px.
- A CMS for projects (Work) and articles (Journal): drafts, preview, publish, unpublish, edit, delete, and cover-image uploads.
- Public pages that show published content only; drafts return 404.
- A password-protected dashboard with an inquiry inbox and complete content management.
- SEO: metadata, a dynamic sitemap, robots rules, and a custom 404 page.
- A production QA suite covering routes, forms, authentication, CMS behavior, uploads, security, and responsive layout.

A deliberate constraint: **no fake clients, no fake testimonials, and no placeholder content**. Work and Journal show polished empty states until real, approved content is published.

---

## 2. Brand and Identity

### 2.1 Who Is We Are Else?

**We Are Else** is a remote creative technology agency that designs, builds, and protects digital products for SaaS companies. The core brand idea:

> **“Not Everything Valuable Is Visible.”**

The agency does not sell “beautiful screens” alone. It brings design, engineering, and security into one conversation. The name is a reminder to look somewhere else: if a sign-up flow feels slow, the answer might be a shorter form, a faster service, or a better way to ask for permission — not simply a redesigned interface.

### 2.2 Audience and Promise

- **Audience:** SaaS founders and product teams that need a partner from idea to launch.
- **Promise:** One team from start to finish, attentive to what users never see: permissions, privacy, performance, and data integrity.
- **Differentiation:** Product Design, Product Build, Product Secure, and Product Growth combined, with optional brand identity work.
- **Pricing:** A custom quote for every project; no fixed price list.

### 2.3 Voice

- Direct and calm, without hype or empty marketing language.
- Confident but not arrogant.
- Practical: talks about steps, constraints, and decisions.
- Human and simple: short sentences, concrete examples.
- Rejects promises without evidence: no testimonials or invented numbers; real work is published only after client approval.

Examples of actual copy:

- “Proof, not promises.”
- “Notes from somewhere else.”
- “We care as much about the things customers never see as the screens they use every day.”
- “A useful first release solves one real problem well.”
- “No trend reports, no filler.”

### 2.4 Logo

The logo is an **original client-supplied asset**, stored at:

```
public/logo.svg
```

**Visual description:**

- **“we are”** sits on the top line in a smaller, slightly tilted lowercase script.
- **“else”** sits below, larger and heavier, in rounded bubble letters.
- All letters are lowercase and off-white `#F2F0F1`.
- The entire lockup is wrapped in a thick black organic cloud/sticker outline, not a rectangle.
- A four-point lime `#E6FF00` star sits at the upper right.
- The whole mark tilts slightly upward, giving it energy and movement.
- The background is transparent. On colored surfaces it gets a white drop-shadow outline.

**Original logo colors:**

| Color     | Hex       | Use                |
| --------- | --------- | ------------------ |
| Black     | `#1A1A1A` | Outline and shadow |
| Off-white | `#F2F0F1` | Lettering          |
| Lime      | `#E6FF00` | Star               |

**Technical details:**

- The `viewBox` was cropped to `101 150 299 200` to remove empty margins while preserving the artwork.
- Used in the header, footer, admin login, and dashboard bar.
- It rotates `-5deg` on hover in the header.
- A white `drop-shadow` filter keeps it legible over colored backgrounds.
- The favicon `app/icon.svg` is a simplified mark — a black rounded square with a lime four-point star — not the full logo.

### 2.5 Color Palette

| Token             | Hex       | Role                                                                 |
| ----------------- | --------- | -------------------------------------------------------------------- |
| `--lime`          | `#E6FF00` | Primary energy/accent color, CTA buttons, card backgrounds           |
| `--purple`        | `#A248FF` | Secondary color, CTA panels, numbered circles, illustration elements |
| `--ink`           | `#090909` | Text, borders, hard shadows                                          |
| `--paper`         | `#F4F4F2` | Light page background                                                |
| `--surface`       | `#FFFFFF` | Cards and panels                                                     |
| Dark: `--ink`     | `#FFFFFF` | Text in dark mode                                                    |
| Dark: `--paper`   | `#19171E` | Dark page background                                                 |
| Dark: `--surface` | `#29262F` | Dark cards and panels                                                |

**Usage rules:**

- Lime is never used as text on white; it is a background with black text.
- Purple is used as a background with white or black text, and as a secondary accent.
- Black is the border and shadow color, never soft gray.
- No gradients or glassmorphism; shadows are **solid** and unblurred.

### 2.6 Typography

| Font                       | Role                                         | Source                                |
| -------------------------- | -------------------------------------------- | ------------------------------------- |
| **DM Sans Variable**       | Body copy, UI, paragraphs, buttons           | `@fontsource-variable/dm-sans`, local |
| **Nunito Variable Italic** | Large headings, numbers, handwritten accents | `@fontsource-variable/nunito`, local  |

- Fonts are loaded from `node_modules` through `@font-face` in `app/style.css`, not Google Fonts or a CDN.
- This avoids external requests, improves speed, and keeps builds stable in restricted environments.
- Headings: Nunito italic at weight 1000, uppercase, `letter-spacing: -0.045em`, `line-height: 0.99`, `-webkit-text-stroke: 0.022em`, and `skew(-4deg)`.
- Body: DM Sans at weight 500, 18px, `line-height: 1.38`, `letter-spacing: -0.025em`.

### 2.7 Visual Language: Neo-Brutalist Sticker

The design is not conventional minimal SaaS; it is **Neo-Brutalist Playful**:

- Thick black borders, `3px`.
- Hard offset shadows at `4px 6px` or `5px 7px`, with no blur.
- Pill buttons with a `100px` radius.
- Large card and panel radii, `34–55px`.
- Tilted sticker elements from `-10deg` to `8deg`.
- Lime highlighter strokes behind links on hover.
- Organic shapes, stars, lightning bolts, checkerboards, and rays.
- Original hand-drawn SVG illustrations, not stock photos.
- Flat, high-contrast colors, not gradients.

**Hero elements:**

- A large panel with organic corners and a subtle perspective tilt.
- A huge centered headline.
- A lime splash, purple wave, black/lime burst with googly eyes that follow the pointer.
- A speech bubble reading “Design / Build / Secure”.
- A purple lightning bolt, checkerboard, rays, and stars.
- All decorative art is `aria-hidden` and animates only for mouse users who have not requested reduced motion.

**Interaction and motion:**

- A custom lime star cursor follows the mouse on fine pointers.
- The character’s pupils track the pointer via CSS variables `--look` and `--up`.
- Sections reveal on scroll through `IntersectionObserver` (20px translation + opacity).
- Logo and stickers rotate on hover.
- Buttons physically press down and lose their shadow.
- A lime underline grows beneath nav links.
- The mobile menu opens and closes, and closes on Escape.
- `prefers-reduced-motion: reduce` is respected everywhere.

### 2.8 Dark Mode

- Toggled from the footer.
- Persisted in `localStorage` under the key `theme`.
- Adds/removes a `dark` class on `<html>`.
- Swaps `--ink`, `--paper`, and `--surface` while keeping lime and purple.
- Applied early in a `useEffect`; a brief pre-hydration flash is possible but acceptable.

### 2.9 Responsive Layout

- Container: `width: min(89%, 1400px)`.
- Breakpoints: `1600px`, `900px`, `860px`, `700px`, `650px`, `460px`, `380px`.
- Tested at `1440`, `900`, `768`, `390`, and `320`.
- No horizontal overflow on any tested page.
- Grids collapse from 4 columns to 2 to 1.
- Long content tables scroll horizontally instead of breaking the page.

### 2.10 Accessibility

- `:focus-visible` with a `4px` purple outline and `5px` offset.
- `aria-current="page"` in dashboard navigation.
- `aria-expanded` and `aria-label` on the mobile menu.
- `role="status"` for success messages and `role="alert"` for errors.
- `alt` text for the logo and cover images; decorative images use `alt=""`.
- Logical heading order, with one `h1` per page.
- Keyboard support for menus and `details`.
- Reduced-motion support.
- High contrast in both themes.

---

## 3. Frontend and Stack

### 3.1 Stack

| Technology       | Version            | Why                                                              |
| ---------------- | ------------------ | ---------------------------------------------------------------- |
| Next.js          | `16.5.1`           | App Router, Server Components, Server Actions, Metadata Routes   |
| React            | `19.3.1`           | `useActionState`, Server Components                              |
| TypeScript       | `7.0.2`            | Type safety                                                      |
| Custom CSS       | —                  | Full control over the identity without utility-class constraints |
| `node:sqlite`    | Built into Node 24 | Local database without an external service                       |
| `react-markdown` | `10.1.0`           | Safe Markdown rendering                                          |
| `remark-gfm`     | `4.0.1`            | Tables, task lists, strikethrough                                |
| Playwright       | `1.66.0`           | End-to-end testing against a production build                    |
| `sharp`          | `0.35.6`           | Test-image generation only; not used by site code                |
| Prettier         | `3.10.3`           | Formatting                                                       |

### 3.2 What Was Not Used

- No Tailwind CSS.
- No CSS-in-JS.
- No component library (shadcn, MUI, Chakra, etc.).
- No Google Fonts or CDN fonts.
- No stock photos.
- No analytics or trackers.
- No ORM (Drizzle/Prisma) — direct SQL with prepared statements.
- No external CMS service — the CMS lives inside the app.

### 3.3 Next.js Configuration

`next.config.ts`:

```ts
export default {
  devIndicators: false,
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "7mb" } },
};
```

- `devIndicators: false` hides development indicators.
- `poweredByHeader: false` removes the `X-Powered-By` header.
- `bodySizeLimit: "7mb"` allows a 6MB cover upload with headroom.

### 3.4 Runtime Requirements

- **Node.js 24+**, because `node:sqlite` is built in.
- npm.
- Persistent, writable storage for `DATA_DIR`.
- No separate database server.

---

## 4. Site Map and Routes

### 4.1 Public English Pages

| Route             | Description                   |
| ----------------- | ----------------------------- |
| `/`               | Homepage                      |
| `/services`       | Services index                |
| `/product-design` | Product design                |
| `/product-build`  | Product build                 |
| `/product-secure` | Product security              |
| `/product-growth` | Product growth                |
| `/process`        | How we work                   |
| `/about`          | About the agency              |
| `/privacy`        | Privacy policy                |
| `/contact`        | Project brief / quote request |
| `/book`           | 30-minute call request        |
| `/work`           | Published project index       |
| `/work/[slug]`    | Published project detail      |
| `/journal`        | Published article index       |
| `/journal/[slug]` | Published article detail      |

### 4.2 French Pages

- `/fr`
- `/fr/contact`
- `/fr/book`
- `/fr/about`
- `/fr/process`
- `/fr/services`
- `/fr/privacy`
- `/fr/product-design`
- `/fr/product-build`
- `/fr/product-secure`
- `/fr/product-growth`

**Note:** Work and Journal are **English-only**. The language link on CMS pages points to `/fr`. There are no `/fr/work` or `/fr/journal` routes.

### 4.3 Dashboard

| Route                  | Function                          |
| ---------------------- | --------------------------------- |
| `/admin`               | Login or inquiry inbox            |
| `/admin/projects`      | Project list (drafts + published) |
| `/admin/projects/new`  | Create a project                  |
| `/admin/projects/[id]` | Edit a project                    |
| `/admin/articles`      | Article list                      |
| `/admin/articles/new`  | Create an article                 |
| `/admin/articles/[id]` | Edit an article                   |

### 4.4 Preview

| Route                   | Function                         |
| ----------------------- | -------------------------------- |
| `/preview/project/[id]` | Project preview (requires login) |
| `/preview/article/[id]` | Article preview (requires login) |

### 4.5 System Routes

| Route             | Function                                    |
| ----------------- | ------------------------------------------- |
| `/media/[name]`   | Serves cover images from `DATA_DIR/uploads` |
| `/sitemap.xml`    | Dynamic sitemap                             |
| `/robots.txt`     | Crawl rules                                 |
| `/icon.svg`       | Site icon                                   |
| Any unknown route | Custom 404 page with HTTP status 404        |

### 4.6 Routing Behavior

- `app/[[...path]]/page.tsx` is an optional catch-all for static pages, including French pages.
- Allowed pages inside the file: `""`, `contact`, `book`, `about`, `process`, `services`, `privacy`, and the four service pages.
- Anything else calls `notFound()`.
- The page uses `export const dynamic = "force-dynamic"` so published CMS content appears immediately.
- `app/not-found.tsx` renders the branded 404 page with `robots: noindex`.

---

## 5. Homepage Section by Section

### 5.1 Header

- Original logo.
- Links: Work, Services, Our Process, Journal, About.
- Lime “Let’s Talk” CTA.
- Mobile menu button.
- Flexible height: `clamp(116px, 10.4vw, 164px)`.
- Logo tilts on hover; nav links get a lime underline.

### 5.2 Hero

**Headline:**

```
Not Everything
Valuable Is Visible.
```

**Copy:**

```
We’re a creative technology agency that designs, builds,
and secures digital products for SaaS companies.
```

**Buttons:**

- “Start a Project” → `/contact`
- “Our Services” → `#services`

**Background:**

- A white panel with organic corners and a black shadow.
- Animated SVG artwork around it.

### 5.3 Services

Section heading: “Our Services” between two lime rays.

Four cards, each with a custom SVG illustration, service name, and short line:

1. **Product Design** — “Intuitive interfaces for complex SaaS workflows.”
2. **Product Build** — “SaaS platforms and custom software built to scale.”
3. **Product Secure** — “Protection for your product, your data and your users.”
4. **Product Growth** — “Smarter onboarding and better retention after launch.”

On hover, the card shifts and rotates, and its title turns lime (or purple on even cards).

### 5.4 Selected Work (Conditional)

- Only appears when at least one project is published.
- Shows the first two projects.
- Heading: “Proof, not promises.”
- Link: “All work ↗” → `/work`.
- Each card: cover or fallback visual, client, year, title, summary, “Read case study ↗”.

### 5.5 Why Else?

A large lime panel with the heading “Why Else?”, a white star, and this copy:

```
We’re a remote creative technology agency for SaaS teams. We care as much about the things customers never see as the screens they use every day.
```

Button: “About Us” → `/about`.

### 5.6 How We Work

Four steps with purple/lime numbered circles:

1. **Discover** — “We meet your team, map the user problem and agree on what success looks like. You get a scope, timeline and custom quote.”
2. **Design** — “We turn the most important workflow into a prototype you can try with users. Feedback shapes the interface before engineering begins.”
3. **Build** — “You review working features in short cycles. We check usability, data privacy and account permissions as each piece comes together.”
4. **Launch** — “We coordinate release, document the product and hand over the code. Together we review early feedback and choose what to improve next.”

Button links to `/process`.

### 5.7 Journal (Conditional)

- Only appears when at least one article is published.
- Shows the first three articles.
- Heading: “Notes from somewhere else.”
- Link: “All notes ↗” → `/journal`.
- Each row: number, date, read time, title, excerpt, arrow.

### 5.8 FAQ

Five expandable questions:

1. Can you work on our existing SaaS product?
2. How much does a project cost?
3. Can you help with our branding too?
4. How do you collaborate remotely?
5. What do we need before getting started?

### 5.9 Final CTA

A purple panel headed “Let’s build something.” with two buttons: Start a Project and Book a Call.

### 5.10 Footer

- Logo.
- `© {current year} We Are Else`.
- Work, Journal, Process, Privacy Policy.
- Dark/light mode toggle.
- Français / English link.

---

## 6. Static Content Pages

### 6.1 Services Index `/services`

- “Our Services” heading.
- The same four service cards.
- Closing CTA.

### 6.2 Four Service Pages

Each page contains:

- A large SVG illustration.
- The service name.
- A detailed description.
- A list of deliverables.
- An “All Services” button.

**Product Design:**

> Intuitive interfaces for complex SaaS workflows.

> We start with the task your customers come back for. We map the steps, test a clickable prototype, then turn the patterns that work into reusable components.

- User research & journey maps
- UI/UX design and prototyping
- Design systems
- Optional brand identity

**Product Build:**

> SaaS platforms and custom software built to scale.

> A useful first release solves one real problem well. We agree on that scope together, then build complete features from database to interface so you can try them early.

- SaaS development
- Web applications
- Custom software
- API integrations

**Product Secure:**

> Protection for your product, your data and your users.

> Who should have access to customer records? What happens if a teammate leaves? We work through these questions with your team and carry the answers into your product decisions.

- Digital product protection
- Data privacy planning
- Access management
- Cybersecurity guidance

**Product Growth:**

> Smarter onboarding and better retention after launch.

> We pair customer feedback with product usage to find where people get stuck. Together we choose a small, measurable change and see whether it helps more customers get value.

- Onboarding design
- Product analytics
- UX improvements
- Ongoing product development

### 6.3 Process Page `/process`

- “How We Work” heading.
- The four steps.
- A “Your first call” section:

```
Bring one workflow you want to improve. In 30 minutes we’ll talk through who uses it, what’s getting in their way and how to tell if a change worked. No deck required.
```

- “Book a Call” button.

### 6.4 About Page `/about`

- “We are Else.”
- Introductory copy.
- The meaning behind the name.
- A “One team, end to end.” section:

```
From the first sketch to the first release, you work directly with the people shaping your product. We share prototypes, working software and decisions along the way. At handover you get the design files, source code and documentation your team needs to keep going.
```

- Services button.

### 6.5 Privacy Page `/privacy`

Three sections:

1. **What we collect** — contact details, company name, message, and stated preferences. A warning not to submit confidential information.
2. **How we use it** — to respond, prepare a quote, or arrange a call. Submissions live in the site database and are reviewed through a private dashboard. Data is not sold.
3. **Storage and your choices** — retained as long as needed for follow-up. Theme preference is stored locally. Access, correction, or deletion can be requested through the contact form.

### 6.6 404 Page

- Heading: “Wrong somewhere.”
- Copy: “This page has moved, or never existed. The good stuff is still back home.”
- “Back home” button.
- Large lime star.
- Real HTTP 404 status.
- `noindex`.

---

## 7. Forms

### 7.1 Project Form `/contact`

**Fields:**

- Name (required)
- Email (required)
- Company (required)
- Phone (optional)
- Services needed (at least one of four checkboxes)
- Estimated budget (required)
- Timeline (required)
- Tell us about your project (required, up to 4,000 characters)
- Privacy policy link

**Server-side validation:**

- `type` must be `project` or `call`.
- Required fields must be non-empty and at most 160 characters.
- Email must match a basic regex.
- Message must be non-empty and at most 4,000 characters.
- At least one service must be selected.
- Phone is optional and at most 160 characters.

**After submission:**

- Saved to the `inbox` table with `details` as JSON.
- A thank-you panel with `role="status"` is shown.
- No email is sent.
- No calendar event is created.

### 7.2 Booking Form `/book`

**Fields:**

- Name
- Email
- Company
- Phone (optional)
- Preferred date and time (UTC) — `datetime-local` with a minimum one hour in the future
- Tell us about your project

**Validation:**

- The time must be in the future.
- Stored as `YYYY-MM-DD HH:mm UTC`.
- Type is `call`.

**After submission:**

- A message confirms the request is saved and asks the user to wait for email confirmation before adding it to a calendar.

### 7.3 Important Notes

- No automatic email is sent.
- No Calendly or Google Calendar integration.
- All requests are reviewed manually at `/admin`.
- No rate limiting or CAPTCHA — an open item for production.

---

## 8. Admin Dashboard

### 8.1 Authentication

- A single password from the `ADMIN_PASSWORD` environment variable.
- No username.
- On success:
  - `until = Date.now() + 8h`.
  - Signed with HMAC-SHA256 using `ADMIN_PASSWORD`.
  - Stored in a cookie named `else_admin` as `until.signature`.
- Cookie properties:
  - `httpOnly: true`
  - `sameSite: "strict"`
  - `path: "/"` — required for previews to work.
  - `secure: true` in production.
  - `maxAge: 8h`.
- `authorized()` checks that the variable exists, the expiry is valid, and the signature matches.
- Without `ADMIN_PASSWORD`, the dashboard is disabled.
- Logout clears the cookie and redirects to `/admin`.
- Any protected page without a session shows the login screen.
- Protected previews redirect to `/admin`.

**Login screen:**

- Logo.
- “Private dashboard”.
- “Welcome back.”
- “Manage inquiries, projects and journal entries.”
- Password field.
- “Incorrect password.” on failure.
- “Sign in” button with a “Signing in…” state.

### 8.2 Shell

- Top bar: logo + “Dashboard” + navigation (Inbox / Projects / Articles) + “View site ↗” + “Sign out”.
- Background follows the global light/dark theme.
- Pages use the site identity but are calmer and more functional.

### 8.3 Inbox `/admin`

- Heading: “New conversations.”
- Stats: inquiry count, project count, article count.
- Each inquiry shows:
  - Status (New / Contacted / Confirmed / Closed).
  - UTC timestamp.
  - Type (project / call).
  - Email as a `mailto:` link.
  - All JSON details: name, company, services, budget, timeline, time, message, phone.
  - Status select + Update button.
  - Delete option.
- “Confirmed” appears only for call requests.
- No separate detail page; everything is in the card.
- Empty state when there are no inquiries.

### 8.4 Project List `/admin/projects`

- Heading: “Case studies.”
- “New project +” button.
- “Project saved.” or “Project deleted.” notice.
- Each row:
  - Thumbnail or first letter.
  - Status (Draft / Published).
  - Last updated date.
  - Title and summary.
  - Edit.
  - Preview ↗.
  - View ↗ (if published).
  - Publish / Unpublish.
  - Delete with confirmation.
- Empty state: “No projects yet. Your first case study starts here.”

### 8.5 Article List `/admin/articles`

Same pattern, with the heading “Field notes.”, a “New article +” button, “Article saved.” / “Article deleted.” notices, and the empty state “No articles yet. Write the first note.”

### 8.6 Editor

**Shared fields:**

- Title (required, 160 characters).
- Slug (required, 80 characters, `[a-z0-9-]`, auto-generated from the title until edited).
- Public address preview below the slug: `/work/...` or `/journal/...`.
- Summary / Excerpt (required, 600 characters).
- Body (required, 50,000 characters, Markdown, 18 rows).
- Cover image (optional).
- Current cover preview + “Remove current cover”.
- Buttons:
  - Save draft (or “Unpublish & save” when published).
  - Publish (or “Save changes” when published).
- General error message on failure.
- Preview ↗ in the header.
- Back-to-list link.

**Project-only fields:**

- Client (160).
- Year (20).
- Services (300, free text such as “Product design, SaaS development, security review”).

**Article fields:**

- No additional fields beyond the shared set.

**Behavior:**

- Saving a draft sets `status = draft`.
- Publishing sets `status = published`; `published_at` is set only the first time.
- Unpublishing sets `status = draft` but keeps `published_at`.
- Re-publishing does not change the original publish date.
- Duplicate slug → “That slug is already in use. Choose another one.”
- Missing fields → a clear error.
- Invalid image → an error.
- Over 6MB → an error.
- On success → redirect to the list with `?saved=1`.
- On delete → `?deleted=1`.

---

## 9. CMS

### 9.1 Data Model

**Project:**

```ts
{
  id: number;
  slug: string;
  title: string;
  summary: string;
  client: string;
  year: string;
  services: string;
  body: string; // Markdown
  cover: string; // /media/uuid.ext or ""
  status: "draft" | "published";
  created_at: string;
  updated_at: string;
  published_at: string | null;
}
```

**Article:**

```ts
{
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string; // Markdown
  cover: string;
  status: "draft" | "published";
  created_at: string;
  updated_at: string;
  published_at: string | null;
}
```

### 9.2 Content Lifecycle

```
Create → Draft → Preview → Publish → Public
                  ↑          ↓
                  └── Unpublish
```

- **Draft:** visible in the dashboard and preview only. The public route returns 404.
- **Published:** appears in `/work` or `/journal`, on the homepage, and in the sitemap.
- **Unpublish:** returns it to Draft immediately; the public route returns 404.
- **Delete:** removes the record and the cover file from disk.
- **Edit:** updates content and replaces the cover if needed, deleting the old file.

### 9.3 Queries

In `app/cms.ts`:

- `listProjects(includeDrafts = false)`
- `listArticles(includeDrafts = false)`
- `projectBySlug(slug)` — published only.
- `articleBySlug(slug)` — published only.
- `projectById(id)` — for the dashboard and preview.
- `articleById(id)` — for the dashboard and preview.
- `formatDate(value)` — English, UTC.
- `readTime(body)` — 220 words per minute, minimum one minute.

**Ordering:** `COALESCE(published_at, updated_at) DESC, id DESC`.

### 9.4 Markdown

- `react-markdown` + `remark-gfm`.
- Supports:
  - Headings (h1–h3 with custom styling).
  - Lists and task lists.
  - Tables.
  - Blockquotes.
  - Links.
  - Images.
  - Inline code and code blocks.
  - Horizontal rules.
- **Raw HTML is not rendered** — safe by default.
- External links open in a new tab with `rel="noreferrer"`.
- Tables use black borders and a lime header, and scroll horizontally on small screens.

### 9.5 Cover Images

- Maximum: **6MB**.
- Types: JPG, PNG, WebP, GIF, AVIF.
- Validated by MIME + magic bytes, not just the extension.
- Filename: `UUID.ext`.
- Public path: `/media/<uuid>.<ext>`.
- Storage: `DATA_DIR/uploads`.
- On replacement: the old file is deleted.
- On cover removal: the file is deleted.
- On content deletion: the cover is deleted.
- If saving fails after upload: the new file is deleted.
- Serving:
  - Correct `Content-Type`.
  - `Content-Length`.
  - `Cache-Control: public, max-age=31536000, immutable`.
  - `X-Content-Type-Options: nosniff`.
  - A regex prevents path traversal.
- No automatic resizing or compression; the image is served as uploaded.

### 9.6 Caching and Revalidation

- Public CMS pages: `force-dynamic`.
- Homepage: `force-dynamic`.
- Sitemap: `force-dynamic`.
- After any save/publish/unpublish/delete:
  - `revalidatePath("/")`
  - `revalidatePath("/work")` or `/journal`
  - `revalidatePath("/work/[slug]")` or `/journal/[slug]`
  - `revalidatePath("/admin/projects")` or `/admin/articles`
- Result: content appears immediately without a rebuild.

### 9.7 Draft Privacy

- All public queries add `WHERE status = 'published'`.
- `projectBySlug` and `articleBySlug` never return drafts.
- Previews call `authorized()` first.
- Without a session → redirect to `/admin`.
- A draft cannot be reached by guessing the URL.

---

## 10. Database

### 10.1 Schema

```sql
CREATE TABLE IF NOT EXISTS inbox (
  id INTEGER PRIMARY KEY,
  received TEXT DEFAULT CURRENT_TIMESTAMP,
  status TEXT DEFAULT 'New',
  type TEXT,
  email TEXT,
  details TEXT
);

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  client TEXT DEFAULT '',
  year TEXT DEFAULT '',
  services TEXT DEFAULT '',
  body TEXT NOT NULL,
  cover TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  published_at TEXT
);

CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  body TEXT NOT NULL,
  cover TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  published_at TEXT
);

CREATE INDEX IF NOT EXISTS projects_status
  ON projects(status, published_at);

CREATE INDEX IF NOT EXISTS articles_status
  ON articles(status, published_at);
```

### 10.2 Files

- `DATA_DIR/inquiries.sqlite` — the database.
- `DATA_DIR/uploads/` — cover images.
- `DATA_DIR` defaults to `./data`.
- In the current development copy: `data/inquiries.sqlite` exists and `data/uploads/` is empty.
- `data/` is excluded from Git.

### 10.3 Backups

- Back up the **entire** `DATA_DIR`, not just the SQLite file.
- Images are linked to records through `/media/...` paths.
- Use persistent storage (a Persistent Volume) in production.
- Do not use ephemeral storage.

---

## 11. SEO and Metadata

### 11.1 Root Metadata

In `app/layout.tsx`:

- `metadataBase` from `NEXT_PUBLIC_SITE_URL` or `http://localhost:3000`.
- Default title: `We Are Else — Creative Technology Agency for SaaS`.
- Template: `%s | We Are Else`.
- Description: “A remote creative technology agency designing, building and protecting SaaS products, web apps and custom software.”
- Open Graph: title, description, type.

### 11.2 Per-Page Metadata

- `generateMetadata` in the catch-all.
- Page title + custom description.
- Service pages use the service description.
- CMS pages:
  - Project/article title.
  - Description = summary/excerpt.
- 404: `noindex, nofollow`.

### 11.3 Sitemap

`app/sitemap.ts`:

- Static English pages.
- All published projects.
- All published articles.
- `lastModified` from `updated_at`.
- Does not include `/admin`, `/preview`, or drafts.
- Dynamic.

### 11.4 Robots

`app/robots.ts`:

```
User-agent: *
Allow: /
Disallow: /admin
Disallow: /preview
Sitemap: {NEXT_PUBLIC_SITE_URL}/sitemap.xml
```

### 11.5 Notes

- No custom OG image yet.
- No explicit canonical URLs.
- No structured data (JSON-LD).
- No RSS feed.
- These are future improvements, not defects.

---

## 12. Security and Privacy

### 12.1 Implemented

- **SQL injection:** all queries use prepared statements.
- **XSS:** React escapes text, and Markdown does not render raw HTML.
- **Path traversal:** strict regex for cover filenames.
- **Uploads:** MIME + magic-byte checks, size limit, UUID names.
- **Auth:** HMAC-SHA256, httpOnly cookie, SameSite=Strict, Secure in production, 8-hour expiry.
- **CSRF:** Server Actions + SameSite=Strict.
- **Admin privacy:** `noindex, nofollow` + robots disallow.
- **Media:** `nosniff` + immutable cache.
- **Headers:** `poweredByHeader: false`.
- **Error messages:** no internal details exposed.
- **Input limits:** every field has a length cap.
- **Slug validation:** lowercase letters, numbers, and hyphens only.

### 12.2 Not Implemented

- Rate limiting on login or forms.
- CAPTCHA or spam protection.
- 2FA.
- Multiple users or roles.
- Audit log.
- Database encryption.
- CSP / HSTS / Permissions-Policy (can be added at the reverse proxy).
- Virus scanning for images (magic bytes only).
- Automatic deletion of old inquiries (retention job).

### 12.3 Privacy

- The Privacy Policy explains what is collected, how it is used, and how it is stored.
- Data lives in the site database.
- Data is not sold.
- Access, correction, or deletion requests go through the contact form.
- Theme preference is stored locally only.
- No tracking or analytics.

---

## 13. QA

### 13.1 Methodology

`qa.mjs`:

- Assumes a production build (`npm run build`).
- Starts Next.js in-process on a random port.
- Uses a temporary `DATA_DIR`.
- Uses a random `ADMIN_PASSWORD`.
- Launches installed Chrome via Playwright (`channel: "chrome"`).
- Sets `reducedMotion: "reduce"` to stabilize animations.
- Captures console and page errors.

### 13.2 What Is Tested

**Public site:**

- Crawls 24 public paths and checks for status 200.
- Checks horizontal overflow at five widths: 1440, 900, 768, 390, 320.
- Checks for broken images (`naturalWidth`).
- 404 page: status 404 + “Wrong somewhere.”
- Mobile menu: open, navigate to `/work`, close.
- FAQ: open `details`.
- Dark mode: toggle, persist, return to light.
- Contact and booking forms:
  - Successful submission.
  - Error when no service is selected.
  - Thank-you panel appears.

**Dashboard:**

- Overflow at five widths.
- Wrong password → error.
- Correct password → login.
- Inbox shows two inquiries.
- Status change to Confirmed.

**CMS:**

- Create a project with a PNG cover.
- Publish it.
- It appears in `/work` with a valid image.
- Detail page + Markdown.
- It appears on the homepage.
- Create an article as a draft.
- Public draft route → 404.
- Draft preview → “Draft preview”.
- Preview without login → redirect to `/admin`.
- Publish the article → appears in `/journal`.
- Open the article + Markdown table.
- It appears on the homepage.
- Sitemap contains published links and excludes `/admin`.
- Robots contains `Disallow: /admin`.
- Unpublish → 404.
- Republish → 200.
- Preview bar → “Published preview”.
- Edit the article, add a new section → it appears.
- Overflow check for every CMS, dashboard, and preview page.
- Duplicate slug → error.
- Invalid image → error.
- Upload a cover over 1MB → success, old cover replaced and deleted from disk.
- Delete the article → 404 + cover deleted.
- Delete the project → 404 + cover deleted.
- Empty states in Work and Journal.
- CMS sections disappear from the homepage after deletion.
- Sign out.
- Final console error array is empty.

### 13.3 Result

```
Public paths: 24 []
Checks passed
```

### 13.4 Fixes Discovered During Testing

- **404 returned 200:** caused by a global `app/loading.tsx`. Removed it and added a custom `app/not-found.tsx`. 404 now returns the correct status.
- **CMS content did not appear immediately:** made the homepage `force-dynamic`.
- **Preview did not work:** set the cookie path to `/`.
- **Overflow on `/admin` at 320px:** reduced the `h1` to `clamp(30px, 5.6vw, 76px)` and added `flex-wrap` to the preview bar.
- **Overflow on the 404 page at 320px:** reduced the `h1` to `clamp(40px, 12vw, 150px)`.
- **Markdown headings/tables:** added styles for `h1`, `table`, `th`, `td`, and checkboxes.
- **Cover upload limit:** tested a 1.6MB image to verify `bodySizeLimit: "7mb"`.
- **Preview bar:** distinguished “Draft preview” from “Published preview”.
- **Expected console errors:** added an `expected404s` counter to ignore only intentional 404s.
- **Playwright strict mode:** used `getByRole` instead of `locator("button")` to avoid multiple matches.
- **Logo:** cropped the `viewBox` to remove empty margins.
- **Fonts:** loaded locally instead of Google Fonts.

### 13.5 Screenshots

Saved to `%TEMP%` after each run:

- `else-work.png`
- `else-project.png`
- `else-project-mobile.png`
- `else-work-mobile.png`
- `else-journal.png`
- `else-article.png`
- `else-article-mobile.png`
- `else-home.png`
- `else-mobile.png`
- `else-admin-projects.png`
- `else-admin-editor.png`
- `else-admin.png`

---

## 14. Running and Deploying

### 14.1 Install

```bash
npm ci
```

### 14.2 Development

```bash
npm run dev
```

Open `http://localhost:3000`.

### 14.3 Production

```bash
npm run build
npm start
```

### 14.4 Environment Variables

| Variable               | Required           | Description                                                        |
| ---------------------- | ------------------ | ------------------------------------------------------------------ |
| `ADMIN_PASSWORD`       | Yes                | Dashboard password. Use a long, unique value in production.        |
| `NEXT_PUBLIC_SITE_URL` | Yes for production | Final `https://...` address used by metadata, sitemap, and robots. |
| `DATA_DIR`             | Optional           | Private, persistent data directory. Defaults to `./data`.          |

- Locally, `.env.local` exists and contains the password. **Do not share or commit its value.**
- `.env.example` documents the variables without values.
- `.gitignore` excludes `.env*` but keeps `.env.example`.

### 14.5 Hosting Requirements

- Node.js 24+.
- Persistent, writable storage.
- HTTPS.
- A reverse proxy (Nginx/Caddy) in front of Next.js.
- Read/write permissions for the server account on `DATA_DIR`.
- Regular backups of `DATA_DIR`.

### 14.6 Pre-Launch Checklist

- [ ] Set a strong, unique `ADMIN_PASSWORD`.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the final domain.
- [ ] Set `DATA_DIR` to a private, persistent directory.
- [ ] Verify directory permissions.
- [ ] Enable HTTPS.
- [ ] Test login.
- [ ] Test a cover upload.
- [ ] Test the contact form.
- [ ] Confirm 404 behavior.
- [ ] Review the privacy text legally.
- [ ] Confirm the contact email (see open items).
- [ ] Set up backups.
- [ ] Add monitoring/logs.
- [ ] Run `node qa.mjs` against the production build.

---

## 15. File Structure

```
we are else/
├─ app/
│  ├─ [[...path]]/
│  │  └─ page.tsx          # Static pages EN/FR + homepage + forms
│  ├─ actions.ts           # Server Actions: forms, login, CMS save/publish/delete, uploads
│  ├─ admin/
│  │  ├─ articles/
│  │  │  ├─ [id]/page.tsx
│  │  │  ├─ new/page.tsx
│  │  │  └─ page.tsx
│  │  ├─ projects/
│  │  │  ├─ [id]/page.tsx
│  │  │  ├─ new/page.tsx
│  │  │  └─ page.tsx
│  │  ├─ delete.tsx        # Delete button with confirmation
│  │  ├─ editor.tsx        # Project/article editor
│  │  ├─ layout.tsx        # Protection + dashboard shell
│  │  ├─ login.tsx
│  │  ├─ nav.tsx
│  │  └─ page.tsx          # Inquiry inbox
│  ├─ art.tsx              # All SVG artwork (hero, spark, arrow, illustrations)
│  ├─ cms-view.tsx         # Work/Journal/detail/preview views
│  ├─ cms.ts               # CMS types and queries
│  ├─ content.ts           # Services/process/FAQ/nav copy EN/FR
│  ├─ icon.svg             # Favicon
│  ├─ inquiry.tsx          # Contact/booking form
│  ├─ journal/
│  │  ├─ [slug]/page.tsx
│  │  └─ page.tsx
│  ├─ layout.tsx           # Root layout + metadata
│  ├─ media/[name]/route.ts
│  ├─ motion.tsx           # Header, effects, theme, menu
│  ├─ not-found.tsx
│  ├─ preview/
│  │  ├─ article/[id]/page.tsx
│  │  └─ project/[id]/page.tsx
│  ├─ robots.ts
│  ├─ site.tsx             # Footer
│  ├─ sitemap.ts
│  ├─ store.ts             # SQLite + auth
│  ├─ style.css            # All design (~1,910 lines)
│  └─ work/
│     ├─ [slug]/page.tsx
│     └─ page.tsx
├─ public/
│  └─ logo.svg             # Original logo
├─ data/                   # Runtime data (ignored by Git)
│  ├─ inquiries.sqlite
│  └─ uploads/
├─ qa.mjs                  # Playwright tests
├─ next.config.ts
├─ package.json
├─ README.md
├─ .env.example
├─ .env.local              # Local only, not committed
├─ .gitignore
├─ PROJECT-REPORT-AR.md    # Arabic version of this report
└─ PROJECT-REPORT-EN.md    # This file
```

### 15.1 Key File Roles

| File                   | Role                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------- |
| `app/style.css`        | Entire design system: colors, fonts, components, responsive rules, dark mode, dashboard |
| `app/content.ts`       | Source of marketing copy and navigation in both languages                               |
| `app/art.tsx`          | All artwork; no external images                                                         |
| `app/actions.ts`       | Server logic, forms, and CMS mutations                                                  |
| `app/store.ts`         | Database creation and authentication                                                    |
| `app/cms.ts`           | Data-access layer                                                                       |
| `app/cms-view.tsx`     | Public content and preview views                                                        |
| `app/admin/editor.tsx` | Editing experience                                                                      |
| `qa.mjs`               | Quality gate                                                                            |
| `README.md`            | Short setup and deployment guide                                                        |

---

## 16. Conversation History and Decisions

### 16.1 Phases

**Phase 1 — Identity and direction:**

- Received the original logo and palette: lime `#E6FF00`, purple, black/white.
- Established the style: Neo-Brutalist Sticker, playful, bold, not a template.
- Defined the brand voice and core message.
- Rejected fake work and testimonials.

**Phase 2 — Public site:**

- Homepage with all sections.
- Four service pages.
- Process / About / Privacy / Contact / Book.
- French version.
- Header, footer, menus, dark mode, motion.
- Forms connected to the database.
- Initial dashboard for the inquiry inbox.
- Initial QA.

**Phase 3 — CMS:**

- Projects/Articles schema.
- Public Work/Journal pages.
- Detail pages.
- Protected previews.
- Project and article editors.
- Cover uploads and serving.
- Publish/unpublish/delete.
- Sitemap and robots.
- Expanded QA.

**Phase 4 — Hardening and quality:**

- Fixed the 404 that returned 200.
- Made the homepage dynamic.
- Fixed the preview cookie.
- Fixed 320px overflow.
- Added advanced Markdown styling.
- Tested >1MB uploads.
- Distinguished preview types.
- Filtered expected console errors.
- Formatted with Prettier.
- Final production build.
- Full QA pass.

### 16.2 Key Design Decisions

- **No Tailwind:** precise control over identity, motion, and hard shadows was easier in custom CSS.
- **No stock photos:** all artwork is original SVG, preserving the identity and reducing assets.
- **No template:** layout and interactions were designed specifically.
- **No fake testimonials/clients:** Work and Journal stay empty until real content exists.
- **English primary:** French is a full version of the static pages.
- **CMS English-only:** a launch decision; can be expanded later.
- **Local SQLite:** simple deployment for a small agency site, with easy backups.
- **Single password:** enough for a small team, but not a full user model.
- **Markdown without HTML:** stronger security.
- **Optional cover:** when absent, a branded typographic treatment is used.
- **Dynamic homepage:** ensures content appears immediately.

### 16.3 Rejected or Avoided

- No Lorem Ipsum.
- No invented client names or metrics.
- No testimonials.
- No fixed pricing.
- No “Team” page with fake names and photos.
- No logos for non-existent clients.
- No Unsplash/Pexels imagery.
- No marketing tracking or cookies.

---

## 17. Open Items and Future Work

### 17.1 Needs a Client Decision

1. **Correct contact email:** `weareelse@gamil.com` appears to be a typo (Gamil instead of Gmail). It is not currently used on the site. What is the correct address? Should it be displayed in the footer/contact page?
2. **Final domain:** needed for `NEXT_PUBLIC_SITE_URL`.
3. **Privacy text and retention period:** need legal review.
4. **Email notifications for inquiries?** Currently the dashboard only.
5. **French CMS?** Currently English-only.
6. **Custom OG image?**

### 17.2 Suggested Technical Improvements

- Add rate limiting to `/admin` and the forms.
- Add CAPTCHA or a honeypot.
- Add email notifications (Resend/Postmark/SES) when an inquiry arrives.
- Add users, roles, and 2FA.
- Add an audit log.
- Add automatic image compression/conversion (WebP/AVIF) and multiple sizes.
- Add `next/image` or an image optimizer.
- Add canonical URLs.
- Add an OG image.
- Add JSON-LD (Organization / Article).
- Add an RSS feed for the Journal.
- Add CI (GitHub Actions).
- Add error monitoring (Sentry).
- Add CSP/HSTS at the proxy level.
- Add a retention job for old inquiries.
- Move `sharp` to `devDependencies` if it remains QA-only.
- Add a media library or orphan-file cleanup.

### 17.3 Fine Print

- `sharp` is in `dependencies` but is only used by `qa.mjs` to generate test images; site code does not import it.
- There is no global `app/loading.tsx`; removing it was intentional to fix 404 behavior.
- `published_at` is not cleared on unpublish; this is intentional to preserve the original publish date.
- `/fr` does not include Work/Journal; CMS language links point to `/fr`.
- The cookie is scoped to `/`, not `/admin`, because previews need it.
- There is no Git repository. If you want version history, initialize one and keep the current `.gitignore`.

---

## 18. Ready-to-Paste Prompt (English)

Copy this into another model or agent:

```
You are continuing the "We Are Else" project.

Local path:
C:\Users\Admin\Desktop\Projects\we are else

Goal:
Maintain the existing identity and extend the site or CMS without breaking the design or functionality.

Context:
- Built with Next.js 16.5.1 App Router + React 19 + TypeScript 7 + custom CSS.
- SQLite via node:sqlite, stored in DATA_DIR (default: data/).
- Content is Markdown via react-markdown + remark-gfm.
- Languages: English primary, French static pages only. The CMS is English-only.
- Dashboard at /admin with a single ADMIN_PASSWORD.
- Work and Journal are managed through the CMS: draft, preview, publish, unpublish, delete.
- Public pages show published content only; drafts return 404.
- Images live in DATA_DIR/uploads and are served through /media/[name].

Brand rules (do not change):
- Lime #E6FF00, purple #A248FF, black #090909, paper #F4F4F2.
- DM Sans for body, Nunito Italic for display headings.
- Neo-Brutalist Sticker style: 3px black borders, hard shadows, pill buttons, tilt, original SVG artwork.
- The original logo is public/logo.svg — do not redraw or replace it.
- Do not use Tailwind, UI kits, stock photos, fake clients, fake testimonials, or Lorem Ipsum.

Rules:
1. Read before editing: app/style.css, app/content.ts, app/actions.ts, app/store.ts, app/cms.ts, app/cms-view.tsx, app/admin/, qa.mjs, README.md.
2. Preserve existing patterns (Server Components, Server Actions, CSS classes).
3. Test at 320 / 390 / 768 / 1440.
4. Run:
   npx prettier --write app qa.mjs --ignore-unknown
   npm run build
   node qa.mjs
   Do not hand off until QA ends with "Checks passed".
5. Do not touch .env.local, data/, or secrets.
6. Do not send email or create calendar events; notifications are not implemented.
7. Adding French CMS content requires new fields, routes, and UI — do not assume they exist.
8. Do not change the identity, palette, or logo without explicit approval.

Current state:
- Production build passes.
- Full QA passes.
- No Git repository.
- Work/Journal are intentionally empty until real, approved content is published.

Likely next tasks:
- Confirm the correct contact email (weareelse@gamil.com looks like a typo).
- Add email notifications for inquiries.
- Add rate limiting / spam protection.
- Add French CMS fields.
- Add an OG image, canonical URLs, and JSON-LD.
- Optimize cover images.
- Set up CI and backups.

Start by reading the files above, then propose a short plan before changing anything.
```

---

## 19. Appendix: Quick Numbers

| Item                        | Value                            |
| --------------------------- | -------------------------------- |
| CSS lines                   | ~1,910                           |
| Public QA paths             | 24                               |
| Tested viewport widths      | 5 (1440 / 900 / 768 / 390 / 320) |
| Max cover size              | 6MB                              |
| Server Action body limit    | 7MB                              |
| Admin session               | 8 hours                          |
| Reading speed               | 220 words/minute                 |
| Project/article title limit | 160 characters                   |
| Summary limit               | 600 characters                   |
| Body limit                  | 50,000 characters                |
| Message limit               | 4,000 characters                 |
| Image types                 | JPG / PNG / WebP / GIF / AVIF    |
| Database                    | SQLite                           |
| CMS tables                  | 3 (inbox, projects, articles)    |
| Site languages              | EN + FR                          |
| CMS language                | EN                               |
| Build status                | Passing                          |
| QA status                   | Passing                          |

---

**End of report.**
