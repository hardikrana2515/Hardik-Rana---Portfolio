import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const HERO_URL = "/prototype/hero";

test.describe("PRT-B.2 Premium Device Presentation & Preview System", () => {
  test("switches all Nuvora, Talkyy (including Calling), and Wordloom modes cleanly with rapid click safety", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HERO_URL);

    // Nuvora: verify 6 tabs & rapid selection + reverse navigation
    const nuvoraStage = page.locator('[data-preview-stage="nuvora"]');
    await nuvoraStage.scrollIntoViewIfNeeded();
    const nuvoraTabs = nuvoraStage.getByRole("tab");
    await expect(nuvoraTabs).toHaveCount(6);

    await nuvoraStage.getByRole("tab", { name: /Desktop/i }).click();
    await nuvoraStage.getByRole("tab", { name: /Mobile/i }).click();
    await nuvoraStage.getByRole("tab", { name: /Analytics/i }).click();
    await expect(nuvoraStage).toHaveAttribute("data-active-scene", "analytics");

    // Reverse back to Overview
    await nuvoraStage.getByRole("tab", { name: /Overview/i }).click();
    await expect(nuvoraStage).toHaveAttribute("data-active-scene", "overview");

    // Keyboard ArrowRight navigation on Nuvora tablist
    const overviewTab = nuvoraStage.getByRole("tab", { name: /Overview/i });
    await overviewTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(nuvoraStage).toHaveAttribute("data-active-scene", "desktop");

    // Talkyy: verify 7 tabs & Calling switcher
    const talkyyStage = page.locator('[data-preview-stage="talkyy"]');
    await talkyyStage.scrollIntoViewIfNeeded();
    await expect(talkyyStage.getByRole("tab")).toHaveCount(7);

    await talkyyStage.getByRole("tab", { name: /Calling/i }).click();
    await expect(talkyyStage).toHaveAttribute("data-active-scene", "calling");

    const voiceCallBtn = talkyyStage.getByRole("button", {
      name: "Group Voice Call",
      exact: true,
    });
    await voiceCallBtn.click();
    await expect(voiceCallBtn).toHaveAttribute("aria-pressed", "true");

    // Wordloom: verify 7 tabs
    const wordloomStage = page.locator('[data-preview-stage="wordloom"]');
    await wordloomStage.scrollIntoViewIfNeeded();
    await expect(wordloomStage.getByRole("tab")).toHaveCount(7);
    await wordloomStage.getByRole("tab", { name: /Create/i }).click();
    await expect(wordloomStage).toHaveAttribute("data-active-scene", "create");

    expect(errors).toEqual([]);
  });

  test("opens MediaInspector full-size modal, dismisses with Escape, and restores focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(HERO_URL);

    const nuvoraStage = page.locator('[data-preview-stage="nuvora"]');
    await nuvoraStage.scrollIntoViewIfNeeded();

    const inspectBtn = nuvoraStage
      .getByRole("button", { name: /Inspect Desktop Workspace/i })
      .first();
    await inspectBtn.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(inspectBtn).toBeFocused();
  });

  test("maintains zero horizontal overflow across 320px..1440px and passes axe WCAG 2.2 AA", async ({
    page,
  }) => {
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(HERO_URL);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(overflow).toBe(false);
    }

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(HERO_URL);
    const axeResults = await new AxeBuilder({ page })
      .include('[data-exhibitions-root="true"]')
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    expect(axeResults.violations).toEqual([]);
  });

  test("resolves immediately under prefers-reduced-motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(HERO_URL);

    const talkyyStage = page.locator('[data-preview-stage="talkyy"]');
    await talkyyStage.scrollIntoViewIfNeeded();
    await talkyyStage.getByRole("tab", { name: /Security/i }).click();
    await expect(talkyyStage).toHaveAttribute("data-active-scene", "security");
  });
});
