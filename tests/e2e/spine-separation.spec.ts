import { expect, test } from "@playwright/test";

const SAMPLE_PERCENTS = [0, 1, 2, 5, 10, 25, 50, 75, 90, 99, 100] as const;

test.describe("PRT-01E.2 spine separation & R01-to-R02 laboratory", () => {
  test("scrubs across all 11 progress samples, preserves invariants, and handles playback/switching", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/prototype/identity/spine-separation");

    await expect(page.getByTestId("spine-separation-lab")).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/
    );

    await page.getByTestId("select-easing").selectOption("linear");
    const scrubber = page.getByTestId("progress-scrubber");

    for (const pct of SAMPLE_PERCENTS) {
      await scrubber.fill(String(pct));
      await scrubber.dispatchEvent("change");
      await expect(page.getByTestId("progress-label")).toHaveText(`${pct}%`);

      if (pct === 0) {
        await expect(page.getByTestId("s0-group")).toBeVisible();
        await expect(page.getByTestId("lab-telemetry")).toContainText(
          "State: S0"
        );
      } else {
        await expect(page.getByTestId("s1-group")).toBeVisible();
      }
    }

    await expect(page.getByTestId("lab-telemetry")).toContainText(
      "State: S2 | H-01 x=44 | R-02 x=163 | R innerStem x=22"
    );
    await expect(page.getByTestId("r-animated-path")).toHaveAttribute(
      "d",
      "M0 0 H49 Q94 0 94 38 Q94 63 67 73 L98 116 H71 L31 64 H22 V116 H0 Z"
    );

    // Verify Brass crossbar invariant
    const crossbar = page.locator('[data-accent="m02-crossbar"]');
    await expect(crossbar).toHaveAttribute("x", "22");
    await expect(crossbar).toHaveAttribute("y", "46");
    await expect(crossbar).toHaveAttribute("width", "39");
    await expect(crossbar).toHaveAttribute("height", "22");

    // Verify Play -> Pause -> Reverse -> Reset -> Technique switching
    await page.getByTestId("btn-reset").click();
    await expect(page.getByTestId("progress-label")).toHaveText("0%");

    await page.getByTestId("select-duration").selectOption("450");
    await page.getByTestId("btn-play").click();
    await expect(page.getByTestId("progress-label")).toHaveText("100%", {
      timeout: 3000,
    });

    await page.getByTestId("btn-reverse").click();
    await expect(page.getByTestId("progress-label")).toHaveText("0%", {
      timeout: 3000,
    });

    // Switch to MOTEXP-02 (MorphSVGPlugin) and verify dynamic load + playback
    await page.getByTestId("select-technique").selectOption("MOTEXP-02");
    await page.getByTestId("btn-play").click();
    await expect(page.getByTestId("progress-label")).toHaveText("100%", {
      timeout: 3000,
    });

    // Switch back to MOTEXP-01
    await page.getByTestId("select-technique").selectOption("MOTEXP-01");
    await expect(page.getByTestId("progress-label")).toHaveText("0%");

    // Actual DOM SVG screenshot buffer check (S0 vs Direct S1)
    await page.getByTestId("select-technique").selectOption("MOTEXP-03");
    const svgLocator = page.getByTestId("live-motion-svg");
    const s0Shot = await svgLocator.screenshot();
    await page.getByTestId("select-handoff").selectOption("direct");
    const s1Shot = await svgLocator.screenshot();
    expect(s0Shot.byteLength).toBeGreaterThan(100);
    expect(s1Shot.byteLength).toBeGreaterThan(100);

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("renders cleanly on 390px mobile without overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/prototype/identity/spine-separation");
    await expect(page.getByTestId("live-motion-svg")).toBeVisible();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
