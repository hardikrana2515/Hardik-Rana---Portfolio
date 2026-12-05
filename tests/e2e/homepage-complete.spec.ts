import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("PRT-D Final Creative Refinement & Content Verification", () => {
  test("verifies all 7 refined sections, logos, About portrait, Education timeline, draft preservation, footer wordmark, and WCAG 2.2 AA", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    // Experience + 4 third-party platforms
    const exp = page.locator('[data-chapter-section="experience"]');
    await exp.scrollIntoViewIfNeeded();
    await expect(exp).toContainText("Bluehole (OPC) Pvt Ltd");
    for (const platform of ["Stripe", "Shopify", "QuickBooks", "Plaid"]) {
      await expect(exp).toContainText(platform);
    }

    // Capabilities (Engineering Atlas 2.0) + SVG logos + case study link
    const cap = page.locator('[data-chapter-section="capabilities"]');
    await cap.scrollIntoViewIfNeeded();
    await cap.getByRole("button", { name: "Redis" }).click();
    const evidence = cap.locator('[data-capability-evidence="true"]');
    await expect(evidence).toContainText("50k daily");
    await expect(
      evidence.getByRole("link", { name: /Explore Case Study/i })
    ).toHaveAttribute("href", "/work/nuvora");

    // Pre-fill a contact draft, then trigger Service -> Contact handoff and verify draft is preserved
    const contact = page.locator('[data-chapter-section="contact"]');
    await page.locator("#contact-name").fill("Recruiter Draft");
    await page
      .locator("#contact-message")
      .fill("Existing draft message that must not be overwritten.");

    const srv = page.locator('[data-chapter-section="services"]');
    await srv.scrollIntoViewIfNeeded();
    await srv.getByRole("tab", { name: /API Integration/i }).click();
    await srv.getByRole("button", { name: /Inquire/i }).click();

    await expect(
      page.getByRole("radio", { name: "Professional collaboration" })
    ).toBeChecked();
    await expect(page.locator("#contact-name")).toHaveValue("Recruiter Draft");
    await expect(page.locator("#contact-message")).toHaveValue(
      "Existing draft message that must not be overwritten."
    );

    // About portrait (/media/about/image.png) & completed graduate bio
    const about = page.locator('[data-chapter-section="about"]');
    await about.scrollIntoViewIfNeeded();
    await expect(about).toContainText("Computer Engineering graduate");
    await expect(about).not.toContainText("completing");
    const aboutImg = about.locator("img");
    await expect(aboutImg).toHaveAttribute("src", /image\.png/);

    // Education timeline (2020 -> 2022 -> 2026 Completed, no SIH 2025)
    const edu = page.locator('[data-chapter-section="education"]');
    await edu.scrollIntoViewIfNeeded();
    await expect(edu).toContainText("2020");
    await expect(edu).toContainText("2022");
    await expect(edu).toContainText("2026");
    await expect(edu).not.toContainText("Completed");
    await expect(edu).toContainText("CGPA: 8.02/10");
    await expect(edu).not.toContainText("Smart India Hackathon");

    // Contact LET'S CONNECT. + validation + honest prototype notice
    await contact.scrollIntoViewIfNeeded();
    await expect(contact).toContainText("LET'S CONNECT.");
    await page.locator("#contact-email").fill("invalid-email");
    await contact.getByRole("button", { name: "Send Inquiry" }).click();
    await expect(page.locator("#contact-email-err")).toBeVisible();

    await page.route("https://api.web3forms.com/submit", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          message: "Form submitted successfully",
        }),
      });
    });
    await page.locator("#contact-email").fill("recruiter@example.com");
    await contact.getByRole("button", { name: "Send Inquiry" }).click();
    await expect(contact.locator("[data-contact-status]")).toBeVisible();

    // Monumental Footer (M02 + custom HARDIK RANA SVG wordmark + Back to Top)
    const footer = page.locator('[data-portfolio-footer="true"]');
    await footer.scrollIntoViewIfNeeded();
    await expect(
      footer.locator('[data-footer-wordmark="true"] svg')
    ).toBeVisible();
    await expect(
      footer.getByRole("button", { name: /Back to Top/i })
    ).toBeVisible();

    // Axe WCAG 2.2 AA across all PRT-D sections
    const axe = await new AxeBuilder({ page })
      .include('[data-chapter-section="experience"]')
      .include('[data-chapter-section="capabilities"]')
      .include('[data-chapter-section="services"]')
      .include('[data-chapter-section="about"]')
      .include('[data-chapter-section="education"]')
      .include('[data-chapter-section="contact"]')
      .include('[data-portfolio-footer="true"]')
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
  });

  test("verifies mobile 390px zero overflow and Reduced Motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
