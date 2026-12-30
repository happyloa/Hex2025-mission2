import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";

const posts = readdirSync("content/blog")
  .filter((file) => file.endsWith(".md"))
  .map((file) => ({
    path: `/blog/${file.slice(0, -3)}`,
    title: readFileSync(`content/blog/${file}`, "utf8").match(
      /^title:\s*["']?(.+?)["']?\s*$/m,
    )![1]!,
  }));

test("all pages render their own title without client errors or overflow", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (/hydration.*mismatch|decode.*font|OTS parsing/i.test(message.text())) {
      errors.push(message.text());
    }
  });
  for (const path of ["/", "/blog", ...posts.map((post) => post.path)]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
    const post = posts.find((post) => post.path === path);
    if (post) {
      await expect(page.locator("h1")).toHaveText(post.title);
      await expect(page.locator("article.prose")).not.toBeEmpty();
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path,
    ).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("search and client navigation preserve article content", async ({
  page,
}) => {
  await page.goto("/blog");
  const articles = page.getByTestId("blog-results").locator("article");
  await expect(articles).toHaveCount(posts.length - 1);
  const newest = await page.locator("main h2").first().innerText();
  await page.getByRole("textbox", { name: "搜尋文章" }).fill(newest);
  await expect(articles.getByRole("heading", { name: newest })).toBeVisible();
  await page.getByRole("textbox", { name: "搜尋文章" }).fill("typescript");
  await expect(articles).toHaveCount(1);
  await articles.locator("..").click();
  await expect(page).toHaveURL(/\/blog\/typescript$/);
  await expect(page.locator("h1")).toContainText("TypeScript");
  await page.getByRole("link", { name: "部落格", exact: true }).click();
  await page
    .getByRole("textbox", { name: "搜尋文章" })
    .fill("no-such-post-xyz");
  await expect(articles).toHaveCount(0);
  await expect(page.getByTestId("blog-results")).toContainText("沒有找到");
});

test("carousel responds to controls, keyboard and resize", async ({ page }) => {
  await page.goto("/");
  const carousel = page.getByRole("region", { name: "部落格精選" });
  await carousel.scrollIntoViewIfNeeded();
  const track = carousel.locator("ul").first();
  const previous = carousel.getByRole("button", { name: "上一張" });
  const next = carousel.getByRole("button", { name: "下一張" });
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(previous).toBeEnabled();
  await carousel.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(previous).toBeDisabled();
  await carousel.focus();
  await page.keyboard.press("ArrowRight");
  await expect(previous).toBeEnabled();
  await expect(track).not.toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  await page.setViewportSize({ width: 768, height: 1000 });
  const card = track.locator(":scope > li").first();
  await expect
    .poll(async () => {
      const [trackBox, cardBox] = await Promise.all([
        track.boundingBox(),
        card.boundingBox(),
      ]);
      return Math.abs(cardBox!.width * 2 - trackBox!.width);
    })
    .toBeLessThan(2);
  for (let i = 0; i < 12 && (await next.isEnabled()); i++) await next.click();
  await expect(next).toBeDisabled();
});

test("carousel keeps keyboard focus on visible slides", async ({ page }) => {
  await page.goto("/");
  const carousel = page.getByRole("region", { name: "部落格精選" });
  const track = carousel.locator("ul").first();
  const slides = track.locator(":scope > li");
  await expect(slides.last()).toHaveJSProperty("inert", true);
  const scrollLeft = () => track.evaluate((el) => el.parentElement!.scrollLeft);
  await carousel.focus();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    expect(await scrollLeft()).toBe(0);
  }
  await slides.first().getByRole("link").focus();
  await page.keyboard.press("ArrowRight");
  await expect(carousel).toBeFocused();
  await expect(slides.first()).toHaveJSProperty("inert", true);
  expect(await scrollLeft()).toBe(0);
});

test("content remains readable without JavaScript", async ({
  browser,
  baseURL,
}, testInfo) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: testInfo.project.use.viewport,
  });
  const page = await context.newPage();
  await page.goto(`${baseURL}/`);
  await expect(
    page.getByRole("heading", { name: "專業服務與方案" }),
  ).toBeVisible();
  expect(
    await page
      .getByRole("heading", { name: "專業服務與方案" })
      .evaluate((el) => getComputedStyle(el).opacity),
  ).toBe("1");
  const card = page
    .getByRole("region", { name: "部落格精選" })
    .locator("ul > li")
    .first();
  expect((await card.boundingBox())!.width).toBeGreaterThan(100);
  await page.goto(`${baseURL}/blog/seo`);
  await expect(page.locator("article.prose")).not.toBeEmpty();
  await context.close();
});

test("reduced motion and keyboard focus remain accessible", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "跳至主要內容" })).toBeFocused();
  const heading = page.getByRole("heading", { name: "專業服務與方案" });
  await expect(heading).toHaveCSS("opacity", "1");
  await expect(heading).toHaveCSS("transform", "none");
});

test("unknown article returns a real 404", async ({ page }) => {
  const response = await page.goto("/blog/no-such-post-xyz");
  expect(response?.status()).toBe(404);
});

test("every generated font decodes even without a locally installed family", async ({
  page,
}) => {
  await page.goto("/");
  const files = readdirSync(".output/public/_nuxt/fonts").filter((file) =>
    file.endsWith(".woff2"),
  );
  expect(files.length).toBeGreaterThan(0);
  const failures = await page.evaluate(async (files) => {
    const results = await Promise.all(
      files.map(async (file, index) => {
        try {
          await new FontFace(
            `font-validation-${index}`,
            `url(/_nuxt/fonts/${file})`,
          ).load();
          return null;
        } catch (error) {
          return `${file}: ${String(error)}`;
        }
      }),
    );
    return results.filter(Boolean);
  }, files);
  expect(failures).toEqual([]);
});

test("responsive layouts and local fonts load at each breakpoint", async ({
  page,
}) => {
  const failedAssets: string[] = [];
  const externalFonts: string[] = [];
  page.on("response", (response) => {
    if (
      /\.(woff2|webp|png)(\?|$)/.test(response.url()) &&
      response.status() >= 400
    ) {
      failedAssets.push(response.url());
    }
  });
  page.on("request", (request) => {
    if (/fonts\.(googleapis|gstatic)\.com/.test(request.url()))
      externalFonts.push(request.url());
  });
  for (const width of [320, 360, 640, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/blog", "/blog/seo"]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${path} at ${width}`,
      ).toBe(true);
      await expect(page.locator("main img").first()).toHaveAttribute(
        "width",
        /\d+/,
      );
    }
  }
  expect(failedAssets).toEqual([]);
  expect(externalFonts).toEqual([]);
});
