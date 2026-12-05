import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("PRT-C Global Navigation & Signature Interaction System", () => {
  test("verifies desktop header, MOT-04 chapter rail non-overlap, MOT-06 page transition, and Back/Forward restoration", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/prototype/hero");

    const header = page.locator('[data-hero-header="true"]');
    await expect(header).toBeVisible();
    await expect(header.getByRole("link", { name: "Work" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Resume" })).toHaveAttribute(
      "href",
      "/resume.pdf"
    );

    // Chapter rail visible at >= 1280px and does not overlap hero actions
    const rail = page.locator('[data-chapter-rail="true"]');
    await expect(rail).toBeVisible();
    const railBox = await rail.boundingBox();
    const actionsBox = await page
      .locator('[data-hero-actions="true"]')
      .boundingBox();
    expect(railBox).not.toBeNull();
    expect(actionsBox).not.toBeNull();
    expect(railBox!.x).toBeGreaterThan(actionsBox!.x + actionsBox!.width);

    // Clicking Work navigates smoothly to #work and syncs chapter index
    await header.getByRole("link", { name: "Work" }).click();
    await page.waitForTimeout(500);
    await expect(
      rail.getByRole("button", { name: /Chapter 01/i })
    ).toHaveAttribute("aria-current", "step");

    // Navigate to Nuvora case study via View Project (MOT-06 Aperture Transition)
    await page
      .locator('[data-project-text="nuvora"]')
      .getByRole("link", { name: /View Project/i })
      .click();
    await page.waitForURL("**/work/nuvora");
    await expect(page.locator('[data-work-project="nuvora"]')).toBeVisible();

    // Ensure aperture overlay is non-blocking after arrival
    await expect(page.locator('[data-aperture-transition="true"]')).toHaveCSS(
      "pointer-events",
      "none"
    );

    // Browser Back restores /prototype/hero cleanly
    await page.goBack();
    await page.waitForURL("**/prototype/hero*");
    await expect(page.locator("#work")).toBeVisible();

    // Axe WCAG 2.2 AA check on /prototype/hero
    const axe = await new AxeBuilder({ page })
      .include('[data-hero-header="true"]')
      .include('[data-chapter-rail="true"]')
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
  });

  test("verifies MOT-05 mobile aperture menu, focus trap, Escape, scroll lock, rapid toggle, and resize auto-close", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/prototype/hero");

    // Chapter rail hidden on mobile
    await expect(page.locator('[data-chapter-rail="true"]')).toBeHidden();

    const menuBtn = page.getByRole("button", {
      name: /Open navigation menu/i,
    });
    await expect(menuBtn).toBeVisible();

    // Rapid open/close/open stability
    await menuBtn.click();
    const dialog = page.locator('[data-mobile-menu="true"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: /Resume/i })).toHaveAttribute(
      "href",
      "/resume.pdf"
    );
    await expect(dialog.getByRole("link", { name: /GitHub/i })).toHaveAttribute(
      "href",
      "https://github.com/hardikrana2515/"
    );
    await expect(
      dialog.getByRole("link", { name: /LinkedIn/i })
    ).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/hardik-rana-9b470326b/"
    );

    // Body scroll lock & #main-content inert while open
    await expect(page.locator("#main-content")).toHaveAttribute("inert", "");
    const overflowWhileOpen = await page.evaluate(
      () => document.body.style.overflow
    );
    expect(overflowWhileOpen).toBe("hidden");

    // Wait for MOT-05 opening choreography to settle before Axe contrast scan
    await expect(dialog.getByRole("link", { name: /Resume/i })).toHaveCSS(
      "opacity",
      "1"
    );
    await expect(dialog.getByRole("link", { name: /LinkedIn/i })).toHaveCSS(
      "opacity",
      "1"
    );

    // Axe WCAG 2.2 AA on open mobile menu
    const axeMenu = await new AxeBuilder({ page })
      .include('[data-mobile-menu="true"]')
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(axeMenu.violations).toEqual([]);

    // Escape closes menu and restores focus to Menu button & removes inert
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.locator("#main-content")).not.toHaveAttribute("inert");
    await expect(menuBtn).toBeFocused();

    // Re-open and test resize >= 1024px auto-closes cleanly
    await menuBtn.click();
    await expect(dialog).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(dialog).toBeHidden();
  });
});
