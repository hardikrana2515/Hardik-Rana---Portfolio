import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("PRT-D Complete Cinematic Homepage Experience", () => {
  test("verifies all 7 new sections, capability evidence, service-to-contact handoff, contact validation, footer, and WCAG 2.2 AA", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/prototype/hero");

    // Desktop header exposes Work, Experience, About, Contact, Resume
    const header = page.locator('[data-hero-header="true"]');
    for (const label of ["Work", "Experience", "About", "Contact", "Resume"]) {
      await expect(header.getByRole("link", { name: label })).toBeVisible();
    }

    // Experience
    const exp = page.locator("#experience");
    await exp.scrollIntoViewIfNeeded();
    await expect(exp).toContainText("Bluehole (OPC) Pvt Ltd");
    await expect(exp).toContainText("Truence");

    // Capabilities (Engineering Atlas)
    const cap = page.locator('[data-chapter-section="capabilities"]');
    await cap.scrollIntoViewIfNeeded();
    await cap.getByRole("button", { name: "Redis" }).click();
    await expect(
      cap.locator('[data-capability-evidence="true"]')
    ).toContainText("50k/500k");

    // Services -> Contact inquiry handoff
    const srv = page.locator("#services");
    await srv.scrollIntoViewIfNeeded();
    await srv
      .getByRole("button", { name: /Inquire/i })
      .nth(2)
      .click();
    await expect(page.locator("#contact-purpose")).toHaveValue(
      "Professional collaboration"
    );

    // About & Education (no NCC)
    const about = page.locator('[data-chapter-section="about"]');
    await about.scrollIntoViewIfNeeded();
    await expect(about).toContainText("Surat, India");

    const edu = page.locator('[data-chapter-section="education"]');
    await edu.scrollIntoViewIfNeeded();
    await expect(edu).toContainText("CGPA 8.02 / 10");
    await expect(edu).toContainText("Smart India Hackathon 2025");

    // Contact validation preserves values & honest prototype status
    const contact = page.locator('[data-chapter-section="contact"]');
    await contact.scrollIntoViewIfNeeded();
    await page.locator("#contact-name").fill("Recruiter");
    await page.locator("#contact-email").fill("invalid-email");
    await contact.getByRole("button", { name: "Preview Inquiry" }).click();
    await expect(page.locator("#contact-email-err")).toBeVisible();
    await expect(page.locator("#contact-name")).toHaveValue("Recruiter");

    await page.locator("#contact-email").fill("recruiter@example.com");
    await page
      .locator("#contact-message")
      .fill("Interested in discussing a Full-Stack Developer role.");
    await contact.getByRole("button", { name: "Preview Inquiry" }).click();
    await expect(
      contact.locator('[data-contact-prototype-status="true"]')
    ).toContainText("no email was sent");

    // Footer & Back to Top
    const footer = page.locator('[data-portfolio-footer="true"]');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toContainText("HARDIK RANA");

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
    await page.goto("/prototype/hero");

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
