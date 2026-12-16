import { chromium } from "playwright";
import { randomFillSync, randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import next from "next";
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import sharp from "sharp";

const dir = mkdtempSync(join(tmpdir(), "else-"));
process.env.DATA_DIR = dir;
process.env.ADMIN_PASSWORD = randomUUID();
const server = createServer();
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
process.env.PORT = String(port);
const app = next({ dev: false, hostname: "127.0.0.1", port });
await app.prepare();
server.on("request", app.getRequestHandler());
const baseURL = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({ baseURL, reducedMotion: "reduce" });
p.setDefaultTimeout(8000);
const errors = [];
let expected404s = 0;
const missingMessage =
  "Failed to load resource: the server responded with a status of 404 (Not Found)";
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() !== "error") return;
  const text = m.text();
  if (expected404s > 0 && text === missingMessage) {
    expected404s--;
    return;
  }
  errors.push(text);
});

const png = await sharp(
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900">
  <rect width="1200" height="900" fill="#E6FF00"/>
  <circle cx="1040" cy="140" r="230" fill="#8B5CF6" stroke="#080808" stroke-width="10"/>
  <path d="M1040 30 1075 105 1155 140 1075 175 1040 250 1005 175 925 140 1005 105Z" fill="#E6FF00" stroke="#080808" stroke-width="7"/>
  <rect x="70" y="80" width="390" height="58" rx="29" fill="#E6FF00" stroke="#080808" stroke-width="5"/>
  <text x="98" y="120" font-family="Arial" font-size="27" font-weight="800" letter-spacing="3" fill="#080808">CASE STUDY 01</text>
  <text x="72" y="610" font-family="Arial Black, Arial" font-size="150" font-weight="900" fill="#080808">FIRST RUN</text>
  <text x="78" y="730" font-family="Arial" font-size="40" font-weight="700" letter-spacing="2" fill="#080808">A CALMER WAY TO ONBOARD</text>
  <rect x="78" y="790" width="420" height="8" fill="#080808"/>
  </svg>`),
)
  .png()
  .toBuffer();
const slug = "a-calmer-way-to-onboard";
const articleSlug = "the-visible-part-is-rarely-the-whole-story";

async function overflow() {
  return p.evaluate(async () => {
    await document.fonts.ready;
    return [...document.querySelectorAll("h1,h2,h3,a,img,button,input,summary")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.left < -1 ||
          r.right > innerWidth + 1 ||
          (el.tagName === "IMG" && !el.naturalWidth)
        );
      })
      .map((el) => el.outerHTML.slice(0, 65));
  });
}

async function checkOverflow(paths, label) {
  for (const path of paths) {
    const response = await p.goto(path);
    assert.equal(response.status(), 200, path);
    for (const width of [1440, 900, 768, 390, 320]) {
      await p.setViewportSize({ width, height: 850 });
      const bad = await overflow();
      if (bad.length) errors.push({ label, path, width, bad });
    }
  }
  await p.setViewportSize({ width: 1440, height: 950 });
}

const inboxLeakPatterns = [
  "New conversations.",
  "admin-stats",
  "admin-inquiry",
  "test@example.org",
  "QA test inquiry",
  "Test User",
  "2035-09-15",
];

async function assertNoAdminLeak(
  path,
  forbidden,
  { expectRedirect = false, headers = {} } = {},
) {
  const res = await fetch(new URL(path, baseURL), {
    redirect: "manual",
    headers,
  });
  const body = await res.text();
  if (expectRedirect) {
    assert.ok(
      [301, 302, 303, 307, 308].includes(res.status),
      `Security check failed: expected redirect for unauthenticated ${path}, got HTTP ${res.status}`,
    );
    const location = res.headers.get("location");
    assert.ok(
      location,
      `Security check failed: redirect for ${path} is missing Location header`,
    );
    assert.equal(
      new URL(location, baseURL).pathname,
      "/admin",
      `Security check failed: expected ${path} to redirect to /admin, got ${location}`,
    );
  } else {
    assert.equal(
      res.status,
      200,
      `Expected HTTP 200 login page for unauthenticated ${path}, got HTTP ${res.status}`,
    );
  }
  for (const snippet of forbidden) {
    assert.ok(
      !body.includes(snippet),
      `Security leak detected: admin data (${JSON.stringify(snippet)}) found in unauthenticated response for ${path}`,
    );
  }
  return { res, body };
}

try {
  const links = new Set(["/"]);
  for (const path of links) {
    assert.equal((await p.goto(path)).status(), 200, path);
    for (const url of await p
      .locator("a")
      .evaluateAll((els) => els.map((e) => e.pathname)))
      links.add(url);
    for (const width of [1440, 900, 768, 390, 320]) {
      await p.setViewportSize({ width, height: 850 });
      const bad = await overflow();
      if (bad.length) errors.push({ path, width, bad });
      if (path === "/" && width === 390)
        await p.screenshot({ path: join(tmpdir(), "else-mobile.png") });
    }
  }
  expected404s++;
  const missing = await p.goto("/definitely-not-a-page");
  assert.equal(missing.status(), 404);
  assert.match(await p.locator(".notfound h1").innerText(), /wrong somewhere/i);
  for (const width of [1440, 900, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 850 });
    const bad = await overflow();
    if (bad.length) errors.push({ path: "/404", width, bad });
  }
  console.log("Public paths:", links.size, errors);

  await p.setViewportSize({ width: 390, height: 850 });
  await p.goto("/");
  await p.locator(".menu").click();
  await p.locator("nav a").first().click();
  await p.waitForURL(/\/work$/);
  await p.setViewportSize({ width: 1440, height: 950 });
  await p.goto("/");
  await p.locator("summary").first().click();
  await p.waitForSelector("details[open]");
  await p.locator("footer button").click();
  await p.waitForSelector("html.dark");
  await p.goto("/");
  await p.locator("footer button").click();
  await p.waitForFunction(
    () => !document.documentElement.classList.contains("dark"),
  );

  for (const path of ["/contact", "/book"]) {
    await p.goto(path);
    const fill = (name, value) =>
      p.locator(`[name="${name}"]`).last().fill(value);
    await fill("name", "Test User");
    await fill("email", "test@localhost");
    await fill("organization", "Test");
    await fill("tel", "+1 555-0100");
    await fill("message", "QA test inquiry");
    if (path === "/contact") {
      await fill("budget", "TBD");
      await fill("timeline", "Flexible");
      await p.locator("form button").click();
      await p.waitForSelector("[role=alert]");
      await p.locator("[name=service]").nth(0).check();
      await p.locator("[name=service]").nth(2).check();
    } else await fill("time", "2035-09-15T14:30");
    // Trigger server-side validation error (email without TLD) and verify inputs are preserved
    await p.locator("form button").click();
    await p.waitForSelector('p[role="alert"]');
    assert.equal(await p.locator('[name="name"]').inputValue(), "Test User");
    assert.equal(
      await p.locator('[name="email"]').inputValue(),
      "test@localhost",
    );
    assert.equal(await p.locator('[name="organization"]').inputValue(), "Test");
    assert.equal(await p.locator('[name="tel"]').inputValue(), "+1 555-0100");
    assert.equal(
      await p.locator('[name="message"]').inputValue(),
      "QA test inquiry",
    );
    if (path === "/contact") {
      assert.equal(await p.locator('[name="budget"]').inputValue(), "TBD");
      assert.equal(
        await p.locator('[name="timeline"]').inputValue(),
        "Flexible",
      );
      assert.equal(await p.locator("[name=service]").nth(0).isChecked(), true);
      assert.equal(await p.locator("[name=service]").nth(1).isChecked(), false);
      assert.equal(await p.locator("[name=service]").nth(2).isChecked(), true);
    } else {
      assert.equal(
        await p.locator('[name="time"]').inputValue(),
        "2035-09-15T14:30",
      );
    }
    // Fix only email and resubmit — preserved fields should submit cleanly
    await fill("email", "test@example.org");
    await p.locator("form button").click();
    await p.waitForSelector(".panel[role=status]");
  }

  // Security check 1: unauthenticated /admin returns 200 login page without leaking inbox data
  const anonAdmin = await assertNoAdminLeak("/admin", inboxLeakPatterns);
  assert.ok(
    anonAdmin.body.includes("Welcome back.") &&
      anonAdmin.body.includes('type="password"'),
    "Expected /admin login form to render for unauthenticated users",
  );
  // Forged cookie and raw RSC payload requests must also not leak inbox data
  await assertNoAdminLeak("/admin", inboxLeakPatterns, {
    headers: { cookie: "else_admin=9999999999999.forgedsignature" },
  });
  await assertNoAdminLeak("/admin?_rsc", inboxLeakPatterns, {
    headers: { RSC: "1" },
  });
  // Unauthenticated sub-routes redirect to /admin without leaking admin content
  await assertNoAdminLeak(
    "/admin/projects",
    ["Case studies.", "admin-entry", "admin-list"],
    { expectRedirect: true },
  );
  await assertNoAdminLeak(
    "/admin/projects",
    ["Case studies.", "admin-entry", "admin-list"],
    {
      expectRedirect: true,
      headers: { cookie: "else_admin=9999999999999.forgedsignature" },
    },
  );
  await assertNoAdminLeak(
    "/admin/articles",
    ["Field notes.", "admin-entry", "admin-list"],
    { expectRedirect: true },
  );

  await p.goto("/admin");
  for (const width of [1440, 900, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 850 });
    const bad = await overflow();
    if (bad.length) errors.push({ label: "login", width, bad });
  }
  await p.setViewportSize({ width: 1440, height: 950 });
  await p.locator("input[type=password]").fill("definitely-wrong");
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.waitForSelector(".admin-error");
  assert.match(await p.locator(".admin-error").innerText(), /incorrect/i);
  await p.locator("input[type=password]").fill(process.env.ADMIN_PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.waitForSelector(".admin-nav");
  await p.waitForSelector(".admin-inquiry");
  assert.equal(await p.locator(".admin-inquiry").count(), 2);
  await p.locator(".admin-inquiry select").first().selectOption("Confirmed");
  await p.locator(".admin-inquiry").first().getByText("Update").click();
  await p.waitForSelector(".admin-status.confirmed");

  // Verify authenticated /admin HTML contains expected admin content
  const authAdminRes = await p.request.get(new URL("/admin", baseURL).href);
  assert.equal(authAdminRes.status(), 200);
  const authAdminHtml = await authAdminRes.text();
  assert.ok(
    authAdminHtml.includes("New conversations.") &&
      authAdminHtml.includes("admin-stats") &&
      authAdminHtml.includes("QA test inquiry"),
    "Authenticated /admin response did not contain expected inbox content",
  );

  await p.goto("/admin/projects/new");
  await p.locator('[name="title"]').fill("A calmer way to onboard");
  await p.waitForFunction(
    () =>
      document.querySelector('[name="slug"]').value ===
      "a-calmer-way-to-onboard",
  );
  await p
    .locator('[name="summary"]')
    .fill("A clearer first-run experience for a growing SaaS platform.");
  await p.locator('[name="client"]').fill("Northstar Labs");
  await p.locator('[name="year"]').fill("2026");
  await p
    .locator('[name="services"]')
    .fill("Product design, SaaS development, access review");
  await p
    .locator('[name="body"]')
    .fill(
      "## The brief\n\nA growing platform needed a clearer path from sign-up to first value.\n\n- Map the first-run journey\n- Prototype the critical step\n- Ship a measurable improvement\n\n> Good onboarding is often the part users never notice.\n\n[See our process](/process)",
    );
  await p.locator('input[type="file"]').setInputFiles({
    name: "cover.png",
    mimeType: "image/png",
    buffer: png,
  });
  await p.locator('form.admin-form button[value="publish"]').click();
  await p.waitForURL(/\/admin\/projects\?saved=1/);
  assert.equal(await p.locator(".admin-entry").count(), 1);
  await p.waitForSelector(".admin-status.published");
  let coverSrc = await p.locator(".admin-thumb img").getAttribute("src");
  assert.match(coverSrc, /^\/media\/[a-f0-9-]+\.png$/);
  const projectId = Number(
    (
      await p
        .locator(".admin-entry")
        .getByRole("link", { name: "Edit" })
        .getAttribute("href")
    )
      .split("/")
      .pop(),
  );
  await p.screenshot({
    path: join(tmpdir(), "else-admin-projects.png"),
    fullPage: true,
  });

  await p.goto("/work");
  await p.waitForSelector(".work-card");
  assert.match(await p.locator(".work-card h2").innerText(), /calmer/i);
  assert.equal(
    await p
      .locator(".work-card img")
      .evaluate((img) => img.complete && img.naturalWidth > 0),
    true,
  );
  await p.screenshot({
    path: join(tmpdir(), "else-work.png"),
    fullPage: true,
  });
  const media = await p.request.get(new URL(coverSrc, baseURL).href);
  assert.equal(media.status(), 200);
  assert.match(media.headers()["content-type"], /image\/png/);

  await p.goto(`/work/${slug}`);
  await p.waitForSelector(".cms-article h1");
  assert.match(await p.locator(".cms-article h1").innerText(), /calmer/i);
  assert.equal(await p.locator(".prose h2").first().innerText(), "The brief");
  await p.screenshot({
    path: join(tmpdir(), "else-project.png"),
    fullPage: true,
  });
  await p.setViewportSize({ width: 390, height: 850 });
  await p.goto("/work");
  await p.waitForSelector(".work-card");
  await p.screenshot({
    path: join(tmpdir(), "else-work-mobile.png"),
    fullPage: true,
  });
  await p.goto(`/work/${slug}`);
  await p.waitForSelector(".cms-article h1");
  await p.screenshot({
    path: join(tmpdir(), "else-project-mobile.png"),
    fullPage: true,
  });

  await p.goto("/");
  await p.waitForSelector(".home-work");
  assert.match(await p.locator(".home-work").innerText(), /calmer/i);

  await p.goto("/admin/articles/new");
  await p
    .locator('[name="title"]')
    .fill("The visible part is rarely the whole story");
  await p.waitForFunction(
    () => document.querySelector('[name="slug"]').value.length > 0,
  );
  await p
    .locator('[name="excerpt"]')
    .fill("A short field note on product decisions that hide in plain sight.");
  await p
    .locator('[name="body"]')
    .fill(
      "## Start with the quiet parts\n\nNot everything valuable is visible. The best product decisions often remove friction rather than add features.\n\nA useful review asks what customers never have to think about.\n\n- Fewer steps\n- Clearer permissions\n- Faster recovery\n\n| Change | Why it matters |\n| --- | --- |\n| Shorter form | Less friction |\n| Clear roles | Fewer support requests |",
    );
  await p.locator('form.admin-form button[value="draft"]').click();
  await p.waitForURL(/\/admin\/articles\?saved=1/);
  await p.waitForSelector(".admin-entry");
  assert.equal(
    (
      await p.request.get(new URL(`/journal/${articleSlug}`, baseURL).href)
    ).status(),
    404,
  );
  const articleId = Number(
    (
      await p
        .locator(".admin-entry")
        .getByRole("link", { name: "Edit" })
        .getAttribute("href")
    )
      .split("/")
      .pop(),
  );

  // Security check 2 & 3: unauthenticated admin routes must redirect and never leak draft/CMS content
  const cmsLeakPatterns = [
    ...inboxLeakPatterns,
    "Case studies.",
    "Field notes.",
    "admin-entry",
    "admin-form",
    "A calmer way to onboard",
    "A clearer first-run experience",
    "The visible part is rarely the whole story",
    "A short field note on product decisions",
    "Start with the quiet parts",
  ];
  for (const adminPath of [
    "/admin/projects",
    "/admin/projects/new",
    `/admin/projects/${projectId}`,
    "/admin/articles",
    "/admin/articles/new",
    `/admin/articles/${articleId}`,
  ]) {
    await assertNoAdminLeak(adminPath, cmsLeakPatterns, {
      expectRedirect: true,
    });
    const followed = await fetch(new URL(adminPath, baseURL));
    assert.equal(
      followed.status,
      200,
      `Expected redirect target for ${adminPath} to return HTTP 200`,
    );
    assert.equal(
      new URL(followed.url).pathname,
      "/admin",
      `Expected ${adminPath} to land on /admin after redirect`,
    );
    const followedBody = await followed.text();
    for (const snippet of cmsLeakPatterns) {
      assert.ok(
        !followedBody.includes(snippet),
        `Security leak detected: admin data (${JSON.stringify(snippet)}) found after redirect from ${adminPath}`,
      );
    }
  }

  const previewHref = `/preview/article/${articleId}`;
  await p.goto(previewHref);
  await p.waitForSelector(".preview-bar");
  assert.match(await p.locator(".preview-bar").innerText(), /Draft preview/i);
  assert.equal(
    await p.locator(".prose h2").first().innerText(),
    "Start with the quiet parts",
  );

  const anon = await browser.newContext({ baseURL });
  const anonPage = await anon.newPage();
  anonPage.setDefaultTimeout(8000);
  await anonPage.goto(previewHref);
  await anonPage.waitForSelector("input[type=password]");
  assert.equal(new URL(anonPage.url()).pathname, "/admin");
  await anon.close();

  await p.goto("/admin/articles");
  await p
    .locator(".admin-entry")
    .first()
    .getByRole("button", { name: "Publish" })
    .click();
  await p.waitForSelector(".admin-status.published");
  await p.goto("/journal");
  await p.waitForSelector(".article-row");
  assert.match(await p.locator(".article-row h2").innerText(), /visible part/i);
  await p.screenshot({
    path: join(tmpdir(), "else-journal.png"),
    fullPage: true,
  });
  await p.goto(`/journal/${articleSlug}`);
  await p.waitForSelector(".journal-article");
  assert.equal(
    await p.locator(".prose h2").first().innerText(),
    "Start with the quiet parts",
  );
  assert.equal(
    await p.locator(".prose table th").first().innerText(),
    "Change",
  );
  await p.screenshot({
    path: join(tmpdir(), "else-article.png"),
    fullPage: true,
  });
  await p.setViewportSize({ width: 390, height: 850 });
  await p.screenshot({
    path: join(tmpdir(), "else-article-mobile.png"),
    fullPage: true,
  });
  await p.goto("/");
  await p.waitForSelector(".home-journal");
  assert.match(await p.locator(".home-journal").innerText(), /visible part/i);
  await p.setViewportSize({ width: 1440, height: 950 });
  await p.screenshot({
    path: join(tmpdir(), "else-home.png"),
    fullPage: true,
  });
  const sitemap = await p.request.get(new URL("/sitemap.xml", baseURL).href);
  assert.equal(sitemap.status(), 200);
  const sitemapXml = await sitemap.text();
  assert.match(sitemapXml, new RegExp(`/work/${slug}`));
  assert.match(sitemapXml, new RegExp(`/journal/${articleSlug}`));
  assert.doesNotMatch(sitemapXml, /\/admin/);
  const robots = await p.request.get(new URL("/robots.txt", baseURL).href);
  assert.equal(robots.status(), 200);
  assert.match(await robots.text(), /Disallow: \/admin/);

  await p.goto("/admin/articles");
  await p
    .locator(".admin-entry")
    .first()
    .getByRole("button", { name: "Unpublish" })
    .click();
  await p.waitForSelector(".admin-status.draft");
  assert.equal(
    (
      await p.request.get(new URL(`/journal/${articleSlug}`, baseURL).href)
    ).status(),
    404,
  );
  await p
    .locator(".admin-entry")
    .first()
    .getByRole("button", { name: "Publish" })
    .click();
  await p.waitForSelector(".admin-status.published");
  assert.equal(
    (
      await p.request.get(new URL(`/journal/${articleSlug}`, baseURL).href)
    ).status(),
    200,
  );
  await p.goto(previewHref);
  await p.waitForSelector(".preview-bar");
  assert.match(
    await p.locator(".preview-bar").innerText(),
    /Published preview/i,
  );

  await p.goto(`/admin/articles/${articleId}`);
  const body = p.locator('[name="body"]');
  await body.fill(
    (await body.inputValue()) +
      "\n\n## A final check\n\nTest the path a customer takes, not only the one you designed.",
  );
  await p.locator('form.admin-form button[value="publish"]').click();
  await p.waitForURL(/\/admin\/articles\?saved=1/);
  await p.goto(`/journal/${articleSlug}`);
  await p.waitForSelector(".journal-article");
  assert.match(await p.locator(".prose").innerText(), /A final check/i);

  await checkOverflow(
    [
      "/",
      "/work",
      `/work/${slug}`,
      "/journal",
      `/journal/${articleSlug}`,
      "/admin",
      "/admin/projects",
      "/admin/articles",
      "/admin/projects/new",
      `/admin/projects/${projectId}`,
      `/admin/articles/${articleId}`,
      `/preview/project/${projectId}`,
      previewHref,
    ],
    "cms",
  );

  await p.goto(`/admin/projects/${projectId}`);
  await p.screenshot({
    path: join(tmpdir(), "else-admin-editor.png"),
    fullPage: true,
  });

  await p.goto("/admin/projects/new");
  await p.locator('[name="title"]').fill("Duplicate slug test");
  await p.locator('[name="slug"]').fill(slug);
  await p.locator('[name="summary"]').fill("This should be rejected.");
  await p.locator('[name="client"]').fill("Unsaved Client");
  await p.locator('[name="year"]').fill("2027");
  await p.locator('[name="services"]').fill("Design, Security");
  await p.locator('[name="body"]').fill("Duplicate slug body.");
  await p.locator('form.admin-form button[value="draft"]').click();
  await p.waitForSelector(".admin-error");
  assert.match(await p.locator(".admin-error").innerText(), /already in use/i);
  assert.equal(
    await p.locator('[name="title"]').inputValue(),
    "Duplicate slug test",
  );
  assert.equal(await p.locator('[name="slug"]').inputValue(), slug);
  assert.equal(
    await p.locator('[name="summary"]').inputValue(),
    "This should be rejected.",
  );
  assert.equal(
    await p.locator('[name="client"]').inputValue(),
    "Unsaved Client",
  );
  assert.equal(await p.locator('[name="year"]').inputValue(), "2027");
  assert.equal(
    await p.locator('[name="services"]').inputValue(),
    "Design, Security",
  );
  assert.equal(
    await p.locator('[name="body"]').inputValue(),
    "Duplicate slug body.",
  );

  await p.goto("/admin/projects/new");
  await p.locator('[name="title"]').fill("Invalid cover test");
  await p.locator('[name="summary"]').fill("This should be rejected.");
  await p.locator('[name="body"]').fill("Invalid cover body.");
  await p.locator('input[type="file"]').setInputFiles({
    name: "cover.png",
    mimeType: "image/png",
    buffer: Buffer.from("not a real image"),
  });
  await p.locator('form.admin-form button[value="draft"]').click();
  await p.waitForSelector(".admin-error");
  assert.match(await p.locator(".admin-error").innerText(), /valid image/i);
  assert.equal(
    await p.locator('[name="summary"]').inputValue(),
    "This should be rejected.",
  );
  assert.equal(
    await p.locator('[name="body"]').inputValue(),
    "Invalid cover body.",
  );

  // Existing project edit failure preserves unsaved edits (including clearing optional fields & checking removeCover)
  await p.goto(`/admin/projects/${projectId}`);
  await p.locator('[name="summary"]').fill("Unsaved edited summary.");
  await p.locator('[name="client"]').fill("");
  await p.locator('[name="year"]').fill("2028");
  await p.locator('[name="services"]').fill("Edited services");
  await p.locator('[name="body"]').fill("Unsaved edited project body.");
  await p.locator('[name="removeCover"]').check();
  await p.locator('input[type="file"]').setInputFiles({
    name: "cover.png",
    mimeType: "image/png",
    buffer: Buffer.from("not a real image"),
  });
  await p.locator('form.admin-form button[value="draft"]').click();
  await p.waitForSelector(".admin-error");
  assert.match(await p.locator(".admin-error").innerText(), /valid image/i);
  assert.equal(
    await p.locator('[name="summary"]').inputValue(),
    "Unsaved edited summary.",
  );
  assert.equal(await p.locator('[name="client"]').inputValue(), "");
  assert.equal(await p.locator('[name="year"]').inputValue(), "2028");
  assert.equal(
    await p.locator('[name="services"]').inputValue(),
    "Edited services",
  );
  assert.equal(
    await p.locator('[name="body"]').inputValue(),
    "Unsaved edited project body.",
  );
  assert.equal(await p.locator('[name="removeCover"]').isChecked(), true);

  // Brand-new and existing article edit failures preserve unsaved input
  await p.goto("/admin/articles/new");
  await p.locator('[name="title"]').fill("Duplicate article test");
  await p.locator('[name="slug"]').fill(articleSlug);
  await p.locator('[name="excerpt"]').fill("Unsaved article excerpt.");
  await p.locator('[name="body"]').fill("Unsaved article body.");
  await p.locator('form.admin-form button[value="draft"]').click();
  await p.waitForSelector(".admin-error");
  assert.match(await p.locator(".admin-error").innerText(), /already in use/i);
  assert.equal(
    await p.locator('[name="title"]').inputValue(),
    "Duplicate article test",
  );
  assert.equal(await p.locator('[name="slug"]').inputValue(), articleSlug);
  assert.equal(
    await p.locator('[name="excerpt"]').inputValue(),
    "Unsaved article excerpt.",
  );
  assert.equal(
    await p.locator('[name="body"]').inputValue(),
    "Unsaved article body.",
  );

  await p.goto(`/admin/articles/${articleId}`);
  await p.locator('[name="excerpt"]').fill("Unsaved edited excerpt.");
  await p.locator('[name="body"]').fill("Unsaved edited article body.");
  await p.locator('input[type="file"]').setInputFiles({
    name: "cover.png",
    mimeType: "image/png",
    buffer: Buffer.from("not a real image"),
  });
  await p.locator('form.admin-form button[value="publish"]').click();
  await p.waitForSelector(".admin-error");
  assert.match(await p.locator(".admin-error").innerText(), /valid image/i);
  assert.equal(
    await p.locator('[name="excerpt"]').inputValue(),
    "Unsaved edited excerpt.",
  );
  assert.equal(
    await p.locator('[name="body"]').inputValue(),
    "Unsaved edited article body.",
  );

  const largeCover = await sharp(
    randomFillSync(Buffer.alloc(1600 * 1200 * 3)),
    { raw: { width: 1600, height: 1200, channels: 3 } },
  )
    .jpeg({ quality: 92 })
    .toBuffer();
  assert.ok(largeCover.length > 1024 * 1024);
  assert.ok(largeCover.length < 6 * 1024 * 1024);
  await p.goto(`/admin/projects/${projectId}`);
  await p.locator('input[type="file"]').setInputFiles({
    name: "large-cover.jpg",
    mimeType: "image/jpeg",
    buffer: largeCover,
  });
  await p.locator('form.admin-form button[value="draft"]').click();
  await p.waitForURL(/\/admin\/projects\?saved=1/);
  // Security check: draft project title/summary must never leak to unauthenticated /admin/projects requests
  for (const draftProjectPath of [
    "/admin/projects",
    `/admin/projects/${projectId}`,
  ]) {
    await assertNoAdminLeak(
      draftProjectPath,
      [
        "Case studies.",
        "admin-entry",
        "admin-form",
        "A calmer way to onboard",
        "A clearer first-run experience",
      ],
      { expectRedirect: true },
    );
  }
  const largeCoverSrc = await p.locator(".admin-thumb img").getAttribute("src");
  assert.match(largeCoverSrc, /^\/media\/[a-f0-9-]+\.jpg$/);
  assert.notEqual(largeCoverSrc, coverSrc);
  assert.equal(
    (await p.request.get(new URL(coverSrc, baseURL).href)).status(),
    404,
  );
  const replaced = await p.request.get(new URL(largeCoverSrc, baseURL).href);
  assert.equal(replaced.status(), 200);
  assert.match(replaced.headers()["content-type"], /image\/jpeg/);
  coverSrc = largeCoverSrc;

  await p.goto("/admin/articles");
  p.once("dialog", (dialog) => dialog.accept());
  await p
    .locator(".admin-entry")
    .first()
    .getByRole("button", { name: "Delete" })
    .click();
  await p.waitForURL(/deleted=1/);
  assert.equal(await p.locator(".admin-entry").count(), 0);
  assert.equal(
    (
      await p.request.get(new URL(`/journal/${articleSlug}`, baseURL).href)
    ).status(),
    404,
  );

  await p.goto("/admin/projects");
  p.once("dialog", (dialog) => dialog.accept());
  await p
    .locator(".admin-entry")
    .first()
    .getByRole("button", { name: "Delete" })
    .click();
  await p.waitForURL(/deleted=1/);
  assert.equal(await p.locator(".admin-entry").count(), 0);
  assert.equal(
    (await p.request.get(new URL(`/work/${slug}`, baseURL).href)).status(),
    404,
  );
  assert.equal(
    (await p.request.get(new URL(coverSrc, baseURL).href)).status(),
    404,
  );
  await p.goto("/work");
  await p.waitForSelector(".cms-empty");
  await p.goto("/journal");
  await p.waitForSelector(".cms-empty");
  assert.equal(await p.locator(".article-row").count(), 0);
  await p.goto("/");
  await p.waitForSelector(".home");
  assert.equal(await p.locator(".home-work").count(), 0);
  assert.equal(await p.locator(".home-journal").count(), 0);

  await p.goto("/admin");
  await p.screenshot({
    path: join(tmpdir(), "else-admin.png"),
    fullPage: true,
  });
  await p.getByText("Sign out").click();
  await p.waitForSelector("input[type=password]");

  // Security check: honeypot silently rejects spam without saving to SQLite
  const countInbox = () => {
    const db = new DatabaseSync(join(dir, "inquiries.sqlite"));
    try {
      return Number(db.prepare("SELECT COUNT(*) AS n FROM inbox").get().n);
    } finally {
      db.close();
    }
  };
  assert.equal(countInbox(), 2);
  await p.goto("/contact");
  await p.locator('[name="name"]').fill("Spam Bot");
  await p.locator('[name="email"]').fill("bot@spam.example");
  await p.locator('[name="organization"]').fill("Bot Corp");
  await p.locator('[name="budget"]').fill("$1");
  await p.locator('[name="timeline"]').fill("Now");
  await p.locator('[name="message"]').fill("Buy cheap links");
  await p.locator('[name="service"]').first().check();
  await p.locator('[name="website"]').fill("https://spam.example", {
    force: true,
  });
  await p.locator("form button").click();
  await p.waitForSelector(".panel[role=status]");
  assert.equal(
    countInbox(),
    2,
    "Spam protection failed: honeypot submission was saved to inbox",
  );

  // Security check: 6th public inquiry submission within 15 minutes is rate-limited (4 earlier + 1 honeypot = 5)
  await p.goto("/contact");
  await p.locator('[name="name"]').fill("Flood User");
  await p.locator('[name="email"]').fill("flood@example.org");
  await p.locator('[name="organization"]').fill("Flood Inc");
  await p.locator('[name="budget"]').fill("$10k");
  await p.locator('[name="timeline"]').fill("Q4");
  await p.locator('[name="message"]').fill("Sixth rapid submission");
  await p.locator('[name="service"]').first().check();
  await p.locator("form button").click();
  await p.waitForSelector('p[role="alert"]');
  assert.match(
    await p.locator('p[role="alert"]').innerText(),
    /too many submissions/i,
    "Rate limit failed: expected rate-limit error on 6th inquiry submission",
  );
  assert.equal(
    await p.locator('[name="message"]').inputValue(),
    "Sixth rapid submission",
    "Rate-limited submission should preserve form input",
  );
  assert.equal(
    countInbox(),
    2,
    "Rate limit failed: rate-limited inquiry was saved to inbox",
  );

  // Security check: 5 failed admin logins trigger lockout (even a correct password is blocked on attempt 6)
  await p.goto("/admin");
  for (let attempt = 1; attempt <= 5; attempt++) {
    await p.locator("input[type=password]").fill(`wrong-guess-${attempt}`);
    await p.getByRole("button", { name: "Sign in" }).click();
    await p.waitForSelector(".admin-error");
    assert.match(
      await p.locator(".admin-error").innerText(),
      /incorrect password/i,
      `Expected incorrect password error on failed attempt ${attempt}`,
    );
  }
  await p.locator("input[type=password]").fill(process.env.ADMIN_PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.waitForFunction(() =>
    /too many failed sign-in attempts/i.test(
      document.querySelector(".admin-error")?.textContent || "",
    ),
  );
  assert.equal(
    await p.locator(".admin-nav").count(),
    0,
    "Brute-force protection failed: admin login succeeded while rate-limited",
  );

  assert.deepEqual(errors, []);
  console.log("Checks passed");
} catch (error) {
  console.log(p.url(), await p.locator("body").innerText(), errors);
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
  await app.close();
  rmSync(dir, { recursive: true, force: true });
}
