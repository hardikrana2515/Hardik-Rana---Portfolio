import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("PRT-B.4 Industrial Isometric Engineering Explorer", () => {
  test("drives Nuvora N-01..N-07 playback, Topology/Sequence sync, ledger, and zero external mutations", async ({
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

    await page.setViewportSize({ width: 1280, height: 850 });
    await page.goto("/work/nuvora");

    const explorer = page.locator('[data-engineering-explorer="nuvora"]');
    await explorer.scrollIntoViewIfNeeded();
    await expect(explorer).toBeVisible();
    await expect(explorer).toHaveAttribute("data-active-scenario", "N-01");
    await expect(explorer).toHaveAttribute("data-playing", "false");

    // Step forward, backward, replay, reset
    await explorer.getByRole("button", { name: "Next" }).click();
    await expect(explorer).toHaveAttribute("data-active-step", "1");
    await explorer.getByRole("button", { name: "Prev" }).click();
    await expect(explorer).toHaveAttribute("data-active-step", "0");

    // Play -> Pause preserves position
    await explorer.getByRole("button", { name: "Play", exact: true }).click();
    await expect(explorer).toHaveAttribute("data-playing", "true");
    await explorer.getByRole("button", { name: "Pause", exact: true }).click();
    await expect(explorer).toHaveAttribute("data-playing", "false");

    // Switch to N-02 Token Ledger and verify ledger panel
    await explorer.getByRole("tab", { name: /N-02/i }).click();
    await expect(explorer.locator('[data-ledger-panel="true"]')).toBeVisible();
    await explorer.getByRole("button", { name: "Next" }).click();
    await expect(explorer.locator('[data-ledger-panel="true"]')).toContainText(
      "6,000"
    );

    // Switch Topology -> Sequence preserving stepIndex = 1
    await explorer.getByRole("button", { name: "Sequence" }).click();
    await expect(explorer.locator('[data-flow-sequence="true"]')).toBeVisible();
    await expect(explorer).toHaveAttribute("data-active-step", "1");

    // Reveal Advanced Scenarios & switch to N-04
    await explorer.getByRole("button", { name: /Advanced/i }).click();
    await explorer.getByRole("tab", { name: /N-04/i }).click();
    await expect(explorer).toHaveAttribute("data-active-scenario", "N-04");

    // Inspect synthetic payload
    await explorer
      .getByRole("button", { name: "Inspect Synthetic Payload" })
      .click();
    await expect(explorer.locator("pre")).toContainText("ttlMs");

    // Reset returns to step 0
    await explorer.getByRole("button", { name: "Reset" }).click();
    await expect(explorer).toHaveAttribute("data-active-step", "0");

    expect(externalRequests).toEqual([]);
  });

  test("verifies Talkyy and Wordloom explorers, mobile layout, Reduced Motion, and Axe WCAG 2.2 AA", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 850 });
    await page.goto("/work/talkyy");
    const talkyyExp = page.locator('[data-engineering-explorer="talkyy"]');
    await talkyyExp.scrollIntoViewIfNeeded();
    await talkyyExp.getByRole("tab", { name: /T-03/i }).click();
    await expect(talkyyExp).toContainText("STUN");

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
    await expect(wordloomExp).toBeVisible();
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
