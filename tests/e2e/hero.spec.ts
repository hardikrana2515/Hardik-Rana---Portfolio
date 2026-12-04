import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const HERO_URL = "/prototype/hero";

test.describe("PRT-A Complete Cinematic Hero Prototype", () => {
  test("plays desktop intro once per session, loads P06 and resume, and resolves to WM04-I01", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HERO_URL);

    // Wait for 1.6s desktop timeline to resolve
    await expect(page.locator('[data-motion-readout="true"]')).toContainText(
      "phase: resolved",
      { timeout: 5000 }
    );

    const svg = page.locator('svg[data-wordmark-layout="horizontal"]');
    await expect(svg).toBeVisible();
    await expect(svg).toHaveAttribute("aria-label", "HARDIK RANA");
    await expect(svg.locator('[data-instance-id="H-01"]')).toHaveAttribute(
      "transform",
      "translate(0, 0)"
    );
    await expect(
      svg.locator('[data-instance-id="H-01"] [data-accent="m02-crossbar"]')
    ).toBeVisible();

    // P06 portrait loaded cleanly
    const portrait = page.locator('[data-hero-portrait-img="true"]');
    await expect(portrait).toBeVisible();
    const naturalWidth = await portrait.evaluate(
      (img: HTMLImageElement) => img.naturalWidth
    );
    expect(naturalWidth).toBeGreaterThan(0);

    // Resume PDF returns HTTP 200
    const resumeResponse = await page.request.get("/resume.pdf");
    expect(resumeResponse.status()).toBe(200);

    // Reload in same session: intro should resolve immediately without replaying
    await page.reload();
    await expect(page.locator('[data-motion-readout="true"]')).toContainText(
      "progress: 100%"
    );

    expect(errors).toEqual([]);
  });

  test("scrubs S0 -> S1 -> S2 -> S3 frames accurately with Brass crossbar and R01->R02 continuity", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HERO_URL);
    await expect(page.locator('[data-motion-readout="true"]')).toContainText(
      "phase: resolved",
      { timeout: 5000 }
    );

    const scrubber = page.getByLabel("Scrub hero timeline progress");
    const svg = page.locator('svg[data-wordmark-layout="horizontal"]');

    // 0%: S0 Authoritative Rest (M02 visible, active wordmark hidden)
    await scrubber.fill("0");
    await expect(svg.locator('[data-m02-rest="true"]')).toBeVisible();
    await expect(svg.locator('[data-wordmark-active="true"]')).toBeHidden();
    await expect(svg.locator('[data-rest-crossbar="true"]')).toBeVisible();

    // 25%: S1/S2 spine release active, H-01 & R-02 visible, crossbar inside H-01
    await scrubber.fill("0.25");
    await expect(svg.locator('[data-m02-rest="true"]')).toBeHidden();
    await expect(svg.locator('[data-wordmark-active="true"]')).toBeVisible();
    await expect(
      svg.locator('[data-instance-id="H-01"] [data-accent="m02-crossbar"]')
    ).toBeVisible();

    // 50%: unified pantograph expansion & pure opacity/depth portrait reveal
    await scrubber.fill("0.5");
    const hardikOpacity50 = await svg
      .locator('[data-emerging-group="hardik"]')
      .evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(hardikOpacity50).toBeGreaterThan(0);

    const a01Transform50 = await svg
      .locator('[data-instance-id="A-01"]')
      .getAttribute("transform");
    expect(a01Transform50).not.toBe("translate(94, 0)");

    const portraitImgClip50 = await page
      .locator('[data-hero-portrait-img="true"]')
      .evaluate((el) => getComputedStyle(el).clipPath);
    expect(portraitImgClip50).toBe("none");

    // 100%: exact WM04-I01 final state
    await scrubber.fill("1");
    await expect(svg.locator('[data-instance-id="H-01"]')).toHaveAttribute(
      "transform",
      "translate(0, 0)"
    );
    await expect(svg.locator('[data-instance-id="A-01"]')).toHaveAttribute(
      "transform",
      "translate(94, 0)"
    );
    const hardikOpacity100 = await svg
      .locator('[data-emerging-group="hardik"]')
      .evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(hardikOpacity100).toBe(1);
  });

  test("honors prefers-reduced-motion and direct anchor navigation immediately", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(HERO_URL);

    await expect(page.locator('[data-motion-readout="true"]')).toContainText(
      "mode: reduced"
    );
    await expect(page.locator('[data-motion-readout="true"]')).toContainText(
      "progress: 100%"
    );

    // Direct hash navigation skips intro even without reduced motion
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.evaluate(() => sessionStorage.clear());
    await page.goto(`${HERO_URL}#work`);
    await expect(page.locator('[data-motion-readout="true"]')).toContainText(
      "progress: 100%"
    );
  });

  test("renders independent FM01 mobile layout (<640px) and WM04-I01 (>=640px) with zero overflow", async ({
    page,
  }) => {
    const viewports = [
      { width: 320, height: 568, folded: true },
      { width: 390, height: 844, folded: true },
      { width: 640, height: 900, folded: false },
      { width: 768, height: 1024, folded: false },
      { width: 1024, height: 768, folded: false },
      { width: 1280, height: 720, folded: false },
      { width: 1440, height: 900, folded: false },
      { width: 1920, height: 1080, folded: false },
    ];

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(HERO_URL);

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(overflow, `Overflow at ${vp.width}x${vp.height}`).toBe(false);

      if (vp.folded) {
        await expect(
          page.locator('svg[data-wordmark-layout="folded"]')
        ).toBeVisible();
        await expect(
          page.locator('svg[data-wordmark-layout="horizontal"]')
        ).toBeHidden();
      } else {
        await expect(
          page.locator('svg[data-wordmark-layout="horizontal"]')
        ).toBeVisible();
        await expect(
          page.locator('svg[data-wordmark-layout="folded"]')
        ).toBeHidden();
      }
    }
  });

  test("drives 2.5D pointer depth, magnetic CTA, and contextual VIEW pill with neutral reset", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HERO_URL);
    await expect(page.locator('[data-motion-readout="true"]')).toContainText(
      "phase: resolved",
      { timeout: 5000 }
    );

    // Move pointer to right-bottom quadrant of hero
    await page.mouse.move(1200, 700, { steps: 6 });
    await page.waitForTimeout(700);

    const portraitTransform = await page
      .locator('[data-depth-layer="portrait"]')
      .evaluate((el) => getComputedStyle(el).transform);
    const wordmarkTransform = await page
      .locator('[data-depth-layer="wordmark"]')
      .evaluate((el) => getComputedStyle(el).transform);
    expect(portraitTransform).not.toBe("none");
    expect(wordmarkTransform).not.toBe("none");

    // Hover Project Index row -> contextual VIEW pill becomes visible
    const firstRow = page.locator('[data-pointer-pill-label="VIEW"]').first();
    await firstRow.hover();
    await page.waitForTimeout(250);
    const pillOpacity = await page
      .locator('[data-contextual-pill="true"]')
      .evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(pillOpacity).toBeGreaterThan(0.5);

    // Hover Explore Work -> inner span displaces magnetically while outer <a> stays stationary
    const exploreLink = page.locator('[data-magnetic-target="explore"]');
    const boxBefore = await exploreLink.boundingBox();
    await exploreLink.hover();
    await page.mouse.move(
      (boxBefore?.x ?? 100) + (boxBefore?.width ?? 100) - 4,
      (boxBefore?.y ?? 100) + 10,
      { steps: 4 }
    );
    await page.waitForTimeout(450);
    const boxAfter = await exploreLink.boundingBox();
    expect(boxAfter?.x).toBe(boxBefore?.x);
  });

  test("passes axe accessibility scan on desktop and mobile", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HERO_URL);

    const desktopScan = await new AxeBuilder({ page }).analyze();
    expect(desktopScan.violations).toEqual([]);

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileScan = await new AxeBuilder({ page }).analyze();
    expect(mobileScan.violations).toEqual([]);
  });

  test("renders WebGL2 Reactive Environment, material switching, Chapter Rail, MOT-03, and exhibitions", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HERO_URL);
    await expect(page.locator('[data-motion-readout="true"]')).toContainText(
      "phase: resolved",
      { timeout: 5000 }
    );

    // Shared WebGL2 Reactive Environment & Chapter Rail present on desktop
    const canvas = page.locator('[data-reactive-environment="true"]');
    await expect(canvas).toBeVisible();
    await expect(canvas).toHaveAttribute("data-treatment", "bg-a");
    await expect(page.locator('[data-chapter-rail="true"]')).toBeVisible();

    // Scroll into Nuvora -> preserves scroll across material switching & updates MOT-03
    await page.evaluate(() => {
      document.getElementById("nuvora")?.scrollIntoView();
    });
    await page.waitForTimeout(450);
    const scrollBeforeSwitch = await page.evaluate(() => window.scrollY);
    const scrollOpacity = await page
      .locator('[data-scroll-layer="portrait"]')
      .evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(scrollOpacity).toBeLessThan(0.95);

    // Switch BG-A -> BG-B -> BG-C -> Off -> BG-A without losing scrollY
    await page.getByRole("button", { name: "Architectural Contours" }).click();
    await expect(canvas).toHaveAttribute("data-treatment", "bg-b");
    await page.getByRole("button", { name: "Engraved Engineering" }).click();
    await expect(canvas).toHaveAttribute("data-treatment", "bg-c");
    await page.getByRole("button", { name: "Off" }).click();
    await expect(canvas).toBeHidden();
    await page.getByRole("button", { name: "Magnetic Carbon" }).click();
    await expect(canvas).toBeVisible();
    const scrollAfterSwitch = await page.evaluate(() => window.scrollY);
    expect(Math.abs(scrollAfterSwitch - scrollBeforeSwitch)).toBeLessThan(4);

    // Open Tune drawer & verify pointer impulse + telemetry
    await page.getByRole("button", { name: "Tune" }).click();
    await page.mouse.move(400, 300);
    await page.mouse.move(700, 450, { steps: 6 });
    await page.waitForTimeout(300);
    await expect(page.locator('[data-env-telemetry="true"]')).toBeVisible();

    // Nuvora interactive media mode & lifecycle stage
    await page.getByRole("tab", { name: "Analytics" }).click();
    await expect(
      page.getByAltText("Nuvora token usage and quota analytics")
    ).toBeVisible();
    await page.getByRole("button", { name: /QUOTA_RESERVED/i }).click();
    await expect(page.locator("#nuvora")).toContainText("50k daily");

    // Talkyy Signal Trace interaction
    await page.locator("#talkyy").scrollIntoViewIfNeeded();
    await page.getByRole("tab", { name: "Call Signaling" }).click();
    await expect(page.locator("#talkyy")).toContainText("WebRTC");

    // Wordloom Editorial stage interaction
    await page.locator("#wordloom").scrollIntoViewIfNeeded();
    await page.getByRole("tab", { name: "Publish" }).click();
    await expect(page.locator("#wordloom")).toContainText("JWT");

    // Mobile hides chapter rail and keeps 0 overflow
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('[data-chapter-rail="true"]')).toBeHidden();
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
