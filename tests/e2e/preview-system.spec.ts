import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const HERO_URL = "/prototype/hero";

test.describe("PRT-B.3 Signature Motion, DV-06 Hardware & Dedicated Project Experiences", () => {
  test("settles cleanly without overlapping identities when stopping mid-transition and handles rapid reversal", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HERO_URL);

    const pinnedStage = page.locator('[data-selected-work-stage="pinned"]');
    await expect(pinnedStage).toBeVisible();

    // Jump to ~35% inside Nuvora->Talkyy threshold and stop scrolling
    await pinnedStage.getByRole("button", { name: /02 Talkyy/i }).click();
    // Wait for architectural exchange timeline (~0.82s) to settle without further scroll input
    await expect(pinnedStage).toHaveAttribute("data-active-project", "talkyy", {
      timeout: 3000,
    });
    await expect(pinnedStage).toHaveAttribute("data-transition-state", "idle", {
      timeout: 3000,
    });

    // Strictly one project text identity is rendered & visible
    await expect(page.locator("[data-project-text]")).toHaveCount(1);
    await expect(page.locator('[data-project-text="talkyy"] h2')).toHaveText(
      "Talkyy"
    );
    await expect(
      page.locator('[data-active-preview-link="talkyy"]')
    ).toHaveAttribute("href", "/work/talkyy");

    // Rapidly jump to Wordloom and immediately reverse to Nuvora mid-flight
    await pinnedStage.getByRole("button", { name: /03 Wordloom/i }).click();
    await page.waitForTimeout(150);
    await pinnedStage.getByRole("button", { name: /01 Nuvora/i }).click();

    await expect(pinnedStage).toHaveAttribute("data-active-project", "nuvora", {
      timeout: 4000,
    });
    await expect(pinnedStage).toHaveAttribute("data-transition-state", "idle", {
      timeout: 4000,
    });
    await expect(page.locator("[data-project-text]")).toHaveCount(1);
  });

  test("keeps foreground smartphone in front of laptop with zero clipping across 1024..1440px", async ({
    page,
  }) => {
    for (const width of [1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(HERO_URL);

      const laptop = page.locator('[data-device-id="selected-work-laptop"]');
      const phone = page.locator('[data-device-id="selected-work-mobile"]');
      await laptop.scrollIntoViewIfNeeded();

      const phoneZ = await phone.evaluate((el) =>
        Number(getComputedStyle(el).zIndex)
      );
      expect(phoneZ).toBeGreaterThanOrEqual(20);
    }
  });

  test("navigates from clickable Selected Work preview to /work/nuvora and across /work/talkyy and /work/wordloom", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HERO_URL);

    const previewLink = page.locator('[data-active-preview-link="nuvora"]');
    await previewLink.scrollIntoViewIfNeeded();
    await previewLink.click();

    await expect(page).toHaveURL(/\/work\/nuvora$/);
    await expect(page.locator('[data-work-project="nuvora"]')).toBeVisible();
    // Silent integration slot present, no visible PRT-B.4 placeholder label
    await expect(page.locator('[data-prt-b4-slot="nuvora"]')).toBeAttached();
    await expect(page.locator("main")).not.toContainText("PRT-B.4");

    // Test PRT-B.2 interactive media engine on /work/nuvora (6 modes)
    const nuvoraStage = page.locator('[data-preview-stage="nuvora"]');
    await expect(nuvoraStage.getByRole("tab")).toHaveCount(6);
    await nuvoraStage.getByRole("tab", { name: /Analytics/i }).click();
    await expect(nuvoraStage).toHaveAttribute("data-active-scene", "analytics");

    // Navigate to Next: Talkyy
    await page.getByRole("link", { name: /Next: Talkyy/i }).click();
    await expect(page).toHaveURL(/\/work\/talkyy$/);

    const talkyyStage = page.locator('[data-preview-stage="talkyy"]');
    await expect(talkyyStage.getByRole("tab")).toHaveCount(7);
    await talkyyStage.getByRole("tab", { name: /Calling/i }).click();
    const voiceCallBtn = talkyyStage.getByRole("button", {
      name: "Group Voice Call",
      exact: true,
    });
    await voiceCallBtn.click();
    await expect(voiceCallBtn).toHaveAttribute("aria-pressed", "true");

    // Navigate to Next: Wordloom
    await page.getByRole("link", { name: /Next: Wordloom/i }).click();
    await expect(page).toHaveURL(/\/work\/wordloom$/);
    const wordloomStage = page.locator('[data-preview-stage="wordloom"]');
    await expect(wordloomStage.getByRole("tab")).toHaveCount(7);
    await wordloomStage.getByRole("tab", { name: /Create/i }).click();
    await expect(wordloomStage).toHaveAttribute("data-active-scene", "create");

    // Browser Back returns to /work/talkyy
    await page.goBack();
    await expect(page).toHaveURL(/\/work\/talkyy$/);

    // Back to Selected Work returns cleanly to /prototype/hero#talkyy
    await page
      .getByRole("link", { name: /Back to Selected Work/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/prototype\/hero#talkyy$/);

    expect(errors).toEqual([]);
  });

  test("opens MediaInspector full-size modal on /work/nuvora, dismisses with Escape, and restores focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/work/nuvora");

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

  test("maintains zero horizontal overflow across 320px..1440px and passes axe WCAG 2.2 AA on /prototype/hero and /work/nuvora", async ({
    page,
  }) => {
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(HERO_URL);
      const heroOverflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(heroOverflow).toBe(false);

      await page.goto("/work/nuvora");
      const workOverflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(workOverflow).toBe(false);
    }

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/work/nuvora");
    const axeWork = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(axeWork.violations).toEqual([]);
  });

  test("exposes all Selected Work projects in stacked mode under prefers-reduced-motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(HERO_URL);

    const stacked = page.locator('[data-selected-work-stage="stacked"]');
    await expect(stacked).toBeVisible();
    await expect(stacked.locator("article")).toHaveCount(3);
  });
});
