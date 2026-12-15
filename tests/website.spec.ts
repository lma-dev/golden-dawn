import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function setDates(page: Page) {
  await page.getByLabel("Check-in", { exact: true }).fill("2090-10-12");
  await page.getByLabel("Check-out", { exact: true }).fill("2090-10-14");
}

test("desktop layout, keyboard navigation, optimized photos and accessibility", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Golden Dawn", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The Experience" })).toBeVisible();
  await expect(page.locator(".hero img")).toHaveJSProperty("complete", true);
  expect(await page.locator(".hero img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  const imageUrl = await page.locator(".hero img").evaluate((image: HTMLImageElement) => image.currentSrc);
  expect(new URL(imageUrl).pathname).toBe("/_next/image");
  const imageHeader = await page.request.get(imageUrl, { headers: { Accept: "image/webp" } });
  expect(imageHeader.headers()["content-type"]).toBe("image/webp");
  await page.locator("header").getByRole("link", { name: "Inquire" }).click();
  await expect(page).toHaveURL(/#inquire$/);
  await expect(page.getByRole("heading", { name: "Plan your stay" })).toBeVisible();
  const progress = page.getByRole("list", { name: "Inquiry progress" });
  await expect(progress.getByRole("listitem")).toHaveCount(4);
  for (const description of ["Guests and dates", "Optional club rentals", "Your contact details", "Check and send"]) {
    await expect(progress.getByText(description, { exact: true })).toBeVisible();
  }
  await expect(page.getByRole("img", { name: "Roads and railway between Golden Dawn Golf Resort and Ishioka Station" })).toBeAttached();
  await expect(page.getByRole("link", { name: "Ishioka Station", exact: true })).toHaveAttribute("href", /36.1910839/);
  const location = page.locator("#location");
  await expect(location.locator("address strong")).toContainText("437-1 Kamisaya");
  await expect(location.locator(".location-travel")).toContainText(/Arriving by Shinkansen\?.*Jōban Line for Ishioka/);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
});

test("390 px layout, reduced motion, estimate and editable second stay", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#inquire");
  await expect.poll(() => page.locator(".hero img").evaluate((image: HTMLImageElement) => decodeURIComponent(image.currentSrc))).toContain("01 Mobile.webp");
  await setDates(page);
  const progress = page.getByRole("list", { name: "Inquiry progress" });
  await expect(progress.getByText("Optional club rentals", { exact: true })).toBeVisible();
  await expect(progress.locator('[aria-current="step"]')).toContainText("Stay");
  const sticky = page.locator(".mobile-estimate");
  await page.getByLabel("Guest names (optional)").fill("Guest One\nGuest Two");
  await expect(sticky).toBeInViewport();
  await expect(sticky).toContainText("$1,600");
  await expect(sticky).toContainText("¥258,000");
  expect(await sticky.evaluate((element) => getComputedStyle(element).position)).toBe("sticky");
  expect(await page.locator("html").evaluate((element) => getComputedStyle(element).scrollBehavior)).toBe("auto");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole("button", { name: "Add another stay" }).click();
  const second = page.getByRole("group", { name: "Stay 2", exact: true });
  await expect(page.getByRole("group", { name: "Stay 1", exact: true }).getByRole("button", { name: /^Stay 1.*Edit$/ }))
    .toHaveAttribute("aria-expanded", "false");
  await expect(second.getByLabel("Guests")).toBeFocused();
  await second.getByLabel("Guests").fill("1");
  await second.getByLabel("Check-in").fill("2090-10-20");
  await second.getByLabel("Check-out").fill("2090-10-21");
  await second.getByLabel("Guest names (optional)").fill("Guest Three");
  await expect(sticky).toContainText("$2,000");
  await expect(sticky).toContainText("¥322,500");
  await expect(page.getByRole("complementary", { name: "Your package" }).locator(".estimate-counts dd .sr-only")).toHaveText(["5", "5", "5", "5"]);
  await second.getByRole("button", { name: "Remove Stay 2", exact: true }).click();
  await expect(sticky).toContainText("$1,600");
  await expect(sticky).toContainText("¥258,000");

  const first = page.getByRole("group", { name: "Stay 1", exact: true });
  await expect(first.getByLabel("Guest names (optional)")).toHaveValue("Guest One\nGuest Two");
  const checkIn = first.getByLabel("Check-in");
  const checkOut = first.getByLabel("Check-out");
  await checkOut.fill("2090-10-12");
  await expect(sticky.locator(".estimate-amount")).toHaveCount(0);
  await checkIn.fill("2020-01-01");
  await checkOut.fill("2020-01-02");
  await expect(sticky.locator(".estimate-amount")).toHaveCount(0);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(checkIn).toHaveAttribute("aria-invalid", "true");
  await expect(progress.locator('[aria-current="step"]')).toContainText("Stay");
});

test("validates, reviews and retains details across a failed inquiry submission", async ({ page }) => {
  await page.goto("/#inquire");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("Check-in")).toHaveAttribute("aria-invalid", "true");
  await setDates(page);
  const guests = page.getByLabel("Guest names (optional)");
  await guests.fill("Guest One\nGuest Two\nGuest Three");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(guests).toBeFocused();
  await expect(guests).toHaveAttribute("aria-invalid", "true");
  await guests.fill("Guest One\nゲスト二");
  await page.getByRole("button", { name: "Edit golf schedule" }).click();
  await page.getByRole("button", { name: "Add a golf date" }).click();
  await page.getByLabel("Rounds per golfer").fill("2");
  const price = page.getByRole("complementary", { name: "Your package" }).locator(".estimate-total .sr-only");
  await expect(price).toHaveText(["$1,600", "¥258,000"]);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Rental clubs (optional)" })).toBeFocused();
  const currentStep = page.getByRole("list", { name: "Inquiry progress" }).locator('[aria-current="step"]');
  await expect(currentStep).toContainText("Clubs");
  await page.getByRole("checkbox", { name: "Request rental clubs" }).check();
  await page.getByLabel("Hand", { exact: true }).selectOption("left");
  await expect(price).toHaveText(["$1,600", "¥258,000"]);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Full name").fill("Synthetic traveler");
  await page.getByLabel("Email address", { exact: true }).fill("test@example.com");
  await page.getByLabel("Phone number").fill("+81 123456789");
  await page.getByLabel("Country of residence").fill("Japan");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Review your inquiry" })).toBeFocused();
  await expect(currentStep).toContainText("Review");
  await expect(page.getByText("Synthetic traveler · Japan")).toBeVisible();
  await expect(page.getByText(/Guest One\s+ゲスト二/)).toBeVisible();
  await expect(price).toHaveText(["$1,600", "¥258,000"]);
  await page.route("**/api/inquiries", (route) => route.fulfill({ status: 503 }), { times: 1 });
  await page.getByRole("button", { name: "Submit inquiry" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Your details are still here" })).toBeVisible();
  await expect(page.getByText(/Guest One\s+ゲスト二/)).toBeVisible();
  await expect(page.getByText("Synthetic traveler · Japan")).toBeVisible();
  await page.getByRole("button", { name: "Submit inquiry" }).click();
  await expect(page.getByRole("heading", { name: "Your inquiry was received." })).toBeFocused();
  await expect(page.getByText("Inquiry reference:")).toBeVisible();
});

test("mobile disclosure and sticky header work with keyboard and section links", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const header = page.locator("header");
  const menu = header.getByText("Menu", { exact: true });
  const toggle = header.locator("summary");
  await expect(menu).toBeAttached();
  await expect(header).toHaveAttribute("data-solid", "false");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(header.getByRole("link", { name: "Experience", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(header.getByRole("link", { name: "Experience", exact: true })).toBeHidden();
  await toggle.click();
  await header.getByRole("link", { name: "Experience", exact: true }).click();
  await expect(page).toHaveURL(/#experience$/);
  await expect(header).toHaveAttribute("data-solid", "true");
  await expect(header.getByRole("link", { name: "Inquire" })).toBeInViewport();
  await expect(toggle.locator("..")).not.toHaveAttribute("open");
});

test("tablet uses a stable layout and keeps the journey legible", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1100 });
  await page.goto("/#experience");
  await expect(page.locator(".cover-flow-slide")).toHaveCount(7);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(820);
  await page.getByRole("heading", { name: "How your stay flows" }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: "Pick-up" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Drop-off" })).toBeVisible();
});

const isHeroPhoto = (url: URL) => url.pathname === "/_next/image" && (url.searchParams.get("url")?.includes("Resort 01") ?? false);

test("preloader follows hero image readiness and appears once per browser session", async ({ page }) => {
  let release = () => {};
  const heroReady = new Promise<void>((resolve) => { release = resolve; });
  await page.route(isHeroPhoto, async (route) => {
    await heroReady;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const preloader = page.getByTestId("site-preloader");
  try {
    await expect(preloader).toBeVisible();
  } finally {
    release();
  }
  await expect(page.locator(".hero img")).toHaveJSProperty("complete", true);
  await expect(preloader).toHaveCount(0);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Golden Dawn", exact: true })).toBeVisible();
  await expect(preloader).toHaveCount(0);
});

test("preloader times out and reduced motion skips it while an image is pending", async ({ page }) => {
  let release = () => {};
  const heroReady = new Promise<void>((resolve) => { release = resolve; });
  await page.route(isHeroPhoto, async (route) => {
    await heroReady;
    await route.abort();
  });
  const preloader = page.getByTestId("site-preloader");
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(preloader).toBeVisible();
    await expect(preloader).toHaveCount(0, { timeout: 2400 });
    await expect(page.locator(".hero img")).toHaveJSProperty("complete", false);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => sessionStorage.clear());
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("link", { name: "Explore Stay & Play" }).click();
    await expect(page).toHaveURL(/#stay-and-play$/);
    await expect(preloader).toHaveCount(0);
  } finally {
    release();
  }
});

test("server-rendered landing sections and mobile links survive without client animations", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto(baseURL!);
    await expect(page.getByRole("heading", { name: "Golden Dawn", exact: true })).toBeVisible();
    await expect(page.getByTestId("site-preloader")).toHaveCount(0);
    const header = page.locator("header");
    await header.locator("summary").click();
    await header.getByRole("link", { name: "Location", exact: true }).click();
    await expect(page).toHaveURL(/#location$/);
    await expect(page.getByRole("link", { name: "Get directions" })).toBeVisible();
    await expect(page.locator(".experience-fallback li")).toHaveCount(7);
    await expect(page.locator(".cover-flow")).toBeHidden();
  } finally {
    await context.close();
  }
});

test("cover flow supports arrows, keyboard, pagination and pointer drag", async ({ page }) => {
  await page.goto("/#experience");
  const gallery = page.getByRole("group", { name: "The Experience" });
  const caption = gallery.locator(".cover-flow-caption");
  await expect(caption.getByRole("heading", { name: "Golf" })).toBeVisible();
  await gallery.getByRole("button", { name: "Next photo" }).click();
  await expect(caption.getByRole("heading", { name: "Stay" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(caption.getByRole("heading", { name: "Dine" })).toBeVisible();
  await gallery.getByRole("button", { name: "Show photo 4: Unwind" }).click();
  await expect(caption.getByText("Take a quiet pause in the resort lounge.")).toBeVisible();
  await expect(gallery.getByRole("button", { name: "Show photo 4: Unwind" })).toHaveAttribute("aria-current", "true");
  const viewport = gallery.locator(".cover-flow-viewport");
  await viewport.scrollIntoViewIfNeeded();
  const bounds = (await viewport.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width * 0.52, bounds.y + bounds.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * 0.36, bounds.y + bounds.height * 0.5, { steps: 7 });
  await page.mouse.up();
  await expect(caption.getByText("See the course from above, with fairways winding past water.")).toBeVisible();
  await gallery.focus();
  await page.keyboard.press("End");
  await expect(caption.getByText("A look inside the resort and its light-filled interiors.")).toBeVisible();
  await gallery.getByRole("button", { name: "Next photo" }).click();
  await expect(caption.getByRole("heading", { name: "Golf" })).toBeVisible();
  await gallery.getByRole("button", { name: "Previous photo" }).click();
  await expect(caption.getByText("A look inside the resort and its light-filled interiors.")).toBeVisible();
  await gallery.getByRole("button", { name: "Show photo 2: Stay", exact: true }).click();
  await gallery.getByRole("button", { name: "Bring photo to center 3: Dine", exact: true }).click();
  await expect(caption.getByRole("heading", { name: "Dine" })).toBeVisible();
  await gallery.getByRole("button", { name: "Advance gallery", exact: true }).click();
  await expect(caption.getByRole("heading", { name: "Unwind" })).toBeVisible();
});

test("mobile cover flow peeks at adjacent photos and supports touch swipes with reduced motion", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    await page.goto(baseURL + "/#experience");
    const viewport = page.locator(".cover-flow-viewport");
    await viewport.scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", { name: /^(Play|Pause) slideshow$/ })).toHaveCount(0);
    const bounds = (await viewport.boundingBox())!;
    const center = (await viewport.locator('[data-position="0"]').boundingBox())!;
    const right = (await viewport.locator('[data-position="1"]').boundingBox())!;
    expect(right.x + right.width).toBeGreaterThan(center.x + center.width);
    expect(right.x).toBeLessThan(bounds.x + bounds.width);
    expect(right.x + right.width).toBeGreaterThan(bounds.x + bounds.width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const touch = await context.newCDPSession(page);
    const y = Math.round(bounds.y + bounds.height / 2);
    const x = Math.round(bounds.x + bounds.width * 0.62);
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (const delta of [12, 28, 48, 75, 104]) {
      await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x - delta, y }] });
    }
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect(page.locator(".cover-flow-caption").getByRole("heading", { name: "Stay" })).toBeVisible();
    await expect(page.locator('.cover-flow-slide[data-position="1"]')).toHaveCSS("transform", /^matrix\(1, 0, 0, 1,/);
  } finally {
    await context.close();
  }
});

test("editorial titles reveal word by word and stay static with reduced motion", async ({ page }) => {
  await page.goto("/#experience");
  const heading = page.getByRole("heading", { name: "The Experience", exact: true });
  await expect(heading.locator(".reveal-word")).toHaveCount(2);
  await expect(heading.locator(".reveal-word").first()).not.toHaveCSS("clip-path", "none");
  await page.getByRole("button", { name: "Next photo" }).click();
  const caption = page.locator(".cover-flow-caption").getByRole("heading", { name: "Stay", exact: true });
  await expect(caption.locator(".reveal-word")).not.toHaveCSS("clip-path", "none");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(heading).toBeVisible();
  await expect(heading.locator(".reveal-word").first()).toHaveCSS("clip-path", "none");
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(caption.locator(".reveal-word")).toHaveCSS("clip-path", "none");
});

test("stay cards validate drafts, remember golf details, and preserve remaining stays on removal", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#inquire");
  const first = page.getByRole("group", { name: "Stay 1", exact: true });
  const second = page.getByRole("group", { name: "Stay 2", exact: true });
  const addStay = page.getByRole("button", { name: "Add another stay" });
  const next = page.getByRole("button", { name: "Continue" });
  const estimate = page.getByRole("complementary", { name: "Your package" });
  await expect(estimate).toHaveCSS("position", "sticky");

  await addStay.click();
  await expect(first.getByLabel("Check-in")).toHaveAttribute("aria-invalid", "true");
  await expect(second).toHaveCount(0);
  await setDates(page);
  await first.getByRole("button", { name: "Edit golf schedule" }).click();
  await first.getByRole("button", { name: "Add a golf date" }).click();
  await first.getByLabel("Rounds per golfer").fill("2");
  await addStay.click();

  await expect(first.getByRole("button", { name: /^Stay 1.*Edit$/ })).toHaveAttribute("aria-expanded", "false");
  await expect(first.locator(".stay-card-summary")).toContainText("12 Oct 2090");
  await expect(first.locator(".stay-card-summary")).toContainText("14 Oct 2090");
  await expect(first.locator(".stay-card-summary")).toContainText("$1,600");
  await expect(first.getByLabel("Guests")).toBeHidden();
  await expect(second.getByLabel("Guests")).toBeFocused();

  await second.getByRole("button", { name: "Done" }).click();
  await expect(second.getByLabel("Check-in")).toHaveAttribute("aria-invalid", "true");
  await first.getByRole("button", { name: /^Stay 1.*Edit$/ }).click();
  await expect(first.getByLabel("Rounds per golfer")).toHaveValue("2");
  await expect(second.getByLabel("Guests")).toBeHidden();
  await next.click();
  await expect(second.getByLabel("Check-in")).toBeFocused();
  await expect(page.getByRole("heading", { name: "When are you coming?" })).toBeVisible();

  await second.getByLabel("Guests").fill("1");
  await second.getByLabel("Check-in").fill("2090-10-20");
  await second.getByLabel("Check-out").fill("2090-10-21");
  await second.getByRole("button", { name: "Done" }).click();
  await expect(second.getByRole("button", { name: /^Stay 2.*Edit$/ })).toBeFocused();
  await expect(estimate).toContainText("$2,000");
  await first.getByRole("button", { name: "Remove Stay 1" }).click();
  await expect(second).toHaveCount(0);
  await expect(first.locator(".stay-card-summary")).toContainText("20 Oct 2090");
  await expect(estimate).toContainText("$400");
  await next.click();
  await expect(page.getByRole("heading", { name: "Rental clubs (optional)" })).toBeFocused();
});

test("cover flow keeps rotating after interaction and respects reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.install();
  await page.goto("/#experience");
  const gallery = page.getByRole("group", { name: "The Experience" });
  const caption = gallery.locator(".cover-flow-caption");
  const viewport = gallery.locator(".cover-flow-viewport");
  await viewport.scrollIntoViewIfNeeded();
  await expect(gallery.getByRole("button", { name: /^(Play|Pause) slideshow$/ })).toHaveCount(0);
  await expect(caption.getByRole("heading", { name: "Golf" })).toBeVisible();
  await page.clock.runFor(5700);
  await expect(caption.getByRole("heading", { name: "Stay" })).toBeVisible();

  await viewport.hover();
  await page.clock.runFor(5700);
  await expect(caption.getByRole("heading", { name: "Dine" })).toBeVisible();

  const previous = gallery.getByRole("button", { name: "Previous photo" });
  await previous.focus();
  await page.keyboard.press("Enter");
  await expect(caption.getByRole("heading", { name: "Stay" })).toBeVisible();
  await expect(gallery.locator('[aria-live="polite"]')).toContainText("Stay");
  await page.clock.runFor(5700);
  await expect(caption.getByRole("heading", { name: "Dine" })).toBeVisible();
  await expect(previous).toBeFocused();
  await expect(gallery.locator('[aria-live="polite"]')).toBeEmpty();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.runFor(5700);
  await expect(caption.getByRole("heading", { name: "Dine" })).toBeVisible();
});

test("package prices count upward and show the exact values immediately with reduced motion", async ({ page }) => {
  await page.addInitScript(() => {
    const samples = new Set<number>();
    Object.defineProperty(window, "capturedPrices", { value: samples });
    new MutationObserver(() => {
      const price = document.querySelector(".package-price .count-up-display")?.textContent;
      if (price) samples.add(Number(price.replace(/[^\d]/g, "")));
    }).observe(document, { childList: true, characterData: true, subtree: true });
  });

  await page.goto("/#stay-and-play");
  const prices = page.locator(".package-price .count-up-display");
  await expect.poll(() => page.evaluate(() => [
    ...(window as unknown as { capturedPrices: Set<number> }).capturedPrices,
  ].some((value) => value > 0 && value < 400))).toBe(true);
  await expect(prices.first()).toHaveText("$400");
  await expect(prices.last()).toHaveText("¥64,500");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(prices.first()).toHaveText("$400");
  await expect(prices.last()).toHaveText("¥64,500");
  expect(await page.evaluate(() => [
    ...(window as unknown as { capturedPrices: Set<number> }).capturedPrices,
  ])).toEqual([400]);

  await page.goto("/#top");
  await expect(page.getByRole("heading", { name: "Golden Dawn", exact: true })).toBeVisible();
  await expect(page.locator(".hero-title-rule")).toHaveCSS("transform", "none");
});

for (const { width, axis } of [{ width: 1440, axis: "x" }, { width: 390, axis: "y" }] as const) {
  test(`journey marker pauses for the daily highlights at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const section = page.getByRole("region", { name: "How your stay flows" });
    const samples = await section.evaluate(async (region, axis) => {
      const marker = region.querySelector<HTMLElement>("[data-journey-marker]")!;
      const nodes = [...region.querySelectorAll("[data-journey-node]")];
      const highlights = [...region.querySelectorAll("[data-journey-highlight]")];
      const center = (element: Element) => {
        const rect = element.getBoundingClientRect();
        return axis === "x" ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
      };

      region.scrollIntoView({ block: "center", behavior: "instant" });
      const order: number[] = [];
      let stoppedAtCenter = true;
      let passedFirstLeg = false;
      let reachedDropOff = false;
      const start = performance.now();
      await new Promise<void>((resolve) => {
        function sample(now: number) {
          const position = center(marker);
          const opacity = Number(getComputedStyle(marker).opacity);
          const shown = opacity > 0.4;
          const [pickup, daily, dropoff] = nodes.map(center);
          if (shown && position > pickup + 8 && position < daily - 8) passedFirstLeg = true;
          if (shown && Math.abs(position - dropoff) < 3) reachedDropOff = true;

          highlights.forEach((highlight, index) => {
            if (Number(getComputedStyle(highlight).opacity) <= 0.55) return;
            if (!order.includes(index)) order.push(index);
            if (!shown || Math.abs(position - daily) > 3) stoppedAtCenter = false;
          });

          if (now - start < 5200 && !(reachedDropOff && opacity <= 0.01)) requestAnimationFrame(sample);
          else resolve();
        }
        requestAnimationFrame(sample);
      });
      return { order, stoppedAtCenter, passedFirstLeg, reachedDropOff };
    }, axis);

    expect(samples).toEqual({ order: [0, 1, 2, 3, 4], stoppedAtCenter: true, passedFirstLeg: true, reachedDropOff: true });
    await expect(section.getByText("Every night · per guest")).toBeVisible();
    await expect(section.getByText("Lunch", { exact: true })).toBeVisible();

    if (axis === "x") {
      const replayed = await section.evaluate(async (region) => {
        const marker = region.querySelector<HTMLElement>("[data-journey-marker]")!;
        window.scrollTo({ top: 0, behavior: "instant" });
        await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        region.scrollIntoView({ block: "center", behavior: "instant" });
        let visible = false;
        const start = performance.now();
        await new Promise<void>((resolve) => {
          function sample(now: number) {
            if (Number(getComputedStyle(marker).opacity) > 0.1) visible = true;
            if (now - start < 620) requestAnimationFrame(sample);
            else resolve();
          }
          requestAnimationFrame(sample);
        });
        return visible;
      });
      expect(replayed).toBe(false);
    }
  });
}

test("the journey stays readable without marker movement in reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const section = page.getByRole("region", { name: "How your stay flows" });
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator("[data-journey-marker]")).toBeHidden();
  await expect(section.getByText("Breakfast", { exact: true })).toBeVisible();
  await expect(section.getByRole("heading", { name: "Drop-off" })).toBeVisible();
  await expect(section.locator(".journey-line-wide")).toHaveCSS("transform", "none");
});
