import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("PRT-B.4 Chromatic Isometric Engineering Journeys", () => {
  test("drives Nuvora flagship journey, contextual inspection, Timeline sync, viewport fitting, and zero external mutations", async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    page.on("request", (req) => {
      const u = req.url();
      if (
        !u.startsWith("http://127.0.0.1") &&
        !u.startsWith("http://localhost")
      ) {
        externalRequests.push(u);
      }
    });

    // Check viewport fitting across 1280x720, 1366x768, 1440x900, and 1920x1080
    for (const vp of [
      { width: 1280, height: 720 },
      { width: 1366, height: 768 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(vp);
      if (vp.width === 1280) {
        await page.goto("/work/nuvora");
      }
      const explorer = page.locator('[data-engineering-explorer="nuvora"]');
      await explorer.scrollIntoViewIfNeeded();
      await expect(explorer).toBeVisible();
      const box = await explorer.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.height).toBeLessThanOrEqual(vp.height);
    }

    await page.setViewportSize({ width: 1280, height: 800 });
    const explorer = page.locator('[data-engineering-explorer="nuvora"]');
    await expect(explorer).toContainText("From Prompt to Intelligence");
    await expect(explorer).toHaveAttribute("data-active-step", "0");
    await expect(explorer).toHaveAttribute("data-playing", "false");

    // Step forward and backward
    await explorer.getByRole("button", { name: "Next" }).click();
    await expect(explorer).toHaveAttribute("data-active-step", "1");
    await explorer.getByRole("button", { name: "Previous" }).click();
    await expect(explorer).toHaveAttribute("data-active-step", "0");

    // Play -> Pause preserves position
    await explorer.getByRole("button", { name: "Play", exact: true }).click();
    await expect(explorer).toHaveAttribute("data-playing", "true");
    await explorer.getByRole("button", { name: "Pause", exact: true }).click();
    await expect(explorer).toHaveAttribute("data-playing", "false");

    // Contextual component inspection popover (no surrounding layout height shift)
    const heightBefore = (await explorer.boundingBox())!.height;
    await explorer
      .getByRole("button", { name: /Inspect Redis Store/i })
      .click();
    const popover = explorer.locator('[data-node-popover="true"]');
    await expect(popover).toBeVisible();
    await expect(popover).toContainText("50,000 daily");
    await popover.getByRole("button", { name: "Synthetic Payload" }).click();
    await expect(popover.locator("pre")).toContainText("idempotencyKey");
    const heightAfter = (await explorer.boundingBox())!.height;
    expect(Math.abs(heightAfter - heightBefore)).toBeLessThanOrEqual(2);
    await popover
      .getByRole("button", { name: "Close component details" })
      .click();
    await expect(popover).toHaveCount(0);

    // Switch Topology -> Timeline preserving stepIndex
    await explorer.getByRole("button", { name: "Next" }).click();
    await explorer.getByRole("button", { name: "Timeline" }).click();
    await expect(explorer.locator('[data-flow-sequence="true"]')).toBeVisible();
    await expect(explorer).toHaveAttribute("data-active-step", "1");

    expect(externalRequests).toEqual([]);
  });

  test("verifies Talkyy and Wordloom flagship journeys, mobile layout, Reduced Motion, and Axe WCAG 2.2 AA", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/work/talkyy");
    const talkyyExp = page.locator('[data-engineering-explorer="talkyy"]');
    await talkyyExp.scrollIntoViewIfNeeded();
    await expect(talkyyExp).toContainText("From Message to Connection");
    await talkyyExp.getByRole("button", { name: "Next" }).click();
    await expect(talkyyExp).toContainText("AES-256");

    // Axe scan on Talkyy explorer
    const axeTalkyy = await new AxeBuilder({ page })
      .include('[data-engineering-explorer="talkyy"]')
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(axeTalkyy.violations).toEqual([]);

    // Wordloom explorer under Reduced Motion & mobile 390px
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/work/wordloom");
    const wordloomExp = page.locator('[data-engineering-explorer="wordloom"]');
    await wordloomExp.scrollIntoViewIfNeeded();
    await expect(wordloomExp).toContainText("From Thought to Publication");
    await wordloomExp.getByRole("button", { name: "Next" }).click();
    await expect(wordloomExp).toHaveAttribute("data-active-step", "1");

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
