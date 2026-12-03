import { expect, test } from "@playwright/test";
import { RUX_VIEWPORT_MATRIX } from "../../src/lib/wordmark";

test.describe("PRT-01D optical & responsive wordmark laboratory", () => {
  test("renders all ten views (A-J) with single accessible name and noindex", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/prototype/identity/wordmark-refinement");

    for (const id of [
      "view-a",
      "view-b",
      "view-c",
      "view-d",
      "view-e",
      "view-f",
      "view-g",
      "view-h",
      "view-i",
      "view-j",
    ]) {
      await expect(page.getByTestId(id)).toBeVisible();
    }

    const finalStage = page.getByTestId("final-static-candidate");
    const visibleSvg = finalStage.locator(
      'svg[aria-label="HARDIK RANA"]:visible'
    );
    await expect(visibleSvg).toHaveCount(1);
    await expect(visibleSvg.locator("[data-instance-id]")).toHaveCount(10);
    await expect(
      visibleSvg.locator('[data-accent="m02-crossbar"]')
    ).toHaveCount(1);

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/
    );

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("has zero page overflow and zero specimen clipping across all 15 RUX-1.0 viewports", async ({
    page,
  }) => {
    await page.goto("/prototype/identity/wordmark-refinement");

    for (const vp of RUX_VIEWPORT_MATRIX) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const metrics = await page.evaluate(() => {
        const docOverflow =
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth;
        const finalStage = document.querySelector(
          '[data-testid="final-static-candidate"]'
        )!;
        const stageRect = finalStage.getBoundingClientRect();
        const svg = Array.from(finalStage.querySelectorAll("svg")).find(
          (el) => el.getBoundingClientRect().width > 0
        );
        const svgRect = svg?.getBoundingClientRect();
        return {
          docOverflow,
          hasVisibleSvg: Boolean(
            svgRect && svgRect.width > 0 && svgRect.height > 0
          ),
          clipped: svgRect ? svgRect.right > stageRect.right + 1 : true,
        };
      });

      expect(metrics.docOverflow).toBe(false);
      expect(metrics.hasVisibleSvg).toBe(true);
      expect(metrics.clipped).toBe(false);
    }
  });
});
