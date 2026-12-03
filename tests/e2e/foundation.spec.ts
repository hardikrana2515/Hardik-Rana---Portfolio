import { expect, test } from "@playwright/test";

test.describe("PRT-00A foundation verification", () => {
  test("loads homepage without runtime errors and initializes GSAP probe", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Development Environment Ready",
      })
    ).toBeVisible();

    const probe = page.getByTestId("motion-smoke-probe");
    await expect(probe).toBeVisible();
    await expect(page.getByTestId("gsap-plugin-status")).toContainText(
      "ScrollTrigger: available"
    );
    await expect(page.getByTestId("gsap-plugin-status")).toContainText(
      "MorphSVGPlugin: available"
    );
    await expect(page.getByTestId("gsap-plugin-status")).toContainText(
      "Flip: available"
    );
    await expect(page.getByTestId("gsap-plugin-status")).toContainText(
      "DrawSVGPlugin: available"
    );

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("supports keyboard navigation via skip link", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to main content" });
    await expect(skipLink).toBeFocused();
  });

  test("honors prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const probe = page.getByTestId("motion-smoke-probe");
    await expect(probe).toHaveAttribute("data-motion-mode", "reduced");
  });

  test("cleans up GSAP animations across repeated mount/unmount cycles", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    const btn = page.getByTestId("toggle-probe-btn");
    const harness = page.getByTestId("probe-harness");

    for (let i = 1; i <= 3; i++) {
      await btn.click();
      await expect(harness).toHaveAttribute("data-probe-mounted", "false");
      await expect(page.getByTestId("unmount-cleanup-stats")).toContainText(
        "Active tweens: 0 | ScrollTriggers: 0"
      );

      await btn.click();
      await expect(harness).toHaveAttribute("data-probe-mounted", "true");
      await expect(page.getByTestId("probe-cycle-count")).toContainText(
        `Cycles: ${i}`
      );
    }

    expect(pageErrors).toEqual([]);
  });

  test("verifies Carbon & Brass tokens, self-hosted fonts, and resource sizes", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const tokenCheck = await page.evaluate(() => {
      const s = getComputedStyle(document.documentElement);
      return {
        canvas: s.getPropertyValue("--color-canvas").trim().toLowerCase(),
        surface: s.getPropertyValue("--color-surface").trim().toLowerCase(),
        deep: s.getPropertyValue("--color-deep").trim().toLowerCase(),
        text: s.getPropertyValue("--color-text").trim().toLowerCase(),
        muted: s.getPropertyValue("--color-text-muted").trim().toLowerCase(),
        brass: s.getPropertyValue("--color-brass").trim().toLowerCase(),
        border: s.getPropertyValue("--color-border").trim().toLowerCase(),
        focus: s.getPropertyValue("--color-focus").trim().toLowerCase(),
      };
    });

    expect(tokenCheck).toEqual({
      canvas: "#131414",
      surface: "#272824",
      deep: "#0d0e0d",
      text: "#e6e0d4",
      muted: "#aaa79e",
      brass: "#c7a66b",
      border: "#454840",
      focus: "#d8bc87",
    });

    const fontFaces = await page.evaluate(() =>
      Array.from(document.fonts)
        .filter((f) => f.status === "loaded")
        .map((f) => ({ family: f.family, weight: f.weight, style: f.style }))
    );

    const families = new Set(
      fontFaces.map((f) => f.family.replace(/['"]/g, ""))
    );
    expect(families.has("Archivo Variable")).toBe(true);
    expect(families.has("IBM Plex Sans")).toBe(true);
    expect(families.has("IBM Plex Mono")).toBe(true);

    const resources = await page.evaluate(() =>
      (
        performance.getEntriesByType("resource") as PerformanceResourceTiming[]
      ).map((r) => ({
        name: r.name,
        initiatorType: r.initiatorType,
        transferSize: r.transferSize,
        encodedBodySize: r.encodedBodySize,
      }))
    );

    const externalFonts = resources.filter(
      (r) =>
        (r.name.endsWith(".woff2") || r.name.includes("fonts.g")) &&
        !r.name.startsWith("http://127.0.0.1:3005/")
    );
    expect(externalFonts).toEqual([]);

    console.log("LOADED_FONT_FACES:", JSON.stringify(fontFaces));
    console.log(
      "RESOURCE_SUMMARY:",
      JSON.stringify(
        resources.map((r) => ({
          path: r.name.replace("http://127.0.0.1:3005", ""),
          transferSize: r.transferSize,
          encodedBodySize: r.encodedBodySize,
        }))
      )
    );
  });
});
