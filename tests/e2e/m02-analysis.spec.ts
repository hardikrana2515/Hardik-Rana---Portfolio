import { expect, test } from "@playwright/test";

test.describe("PRT-01A M02 analysis laboratory", () => {
  test("renders all five static analytical views without runtime errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/prototype/identity/m02-analysis");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Original M02 Geometry & Construction",
      })
    ).toBeVisible();

    for (const id of ["view-a", "view-b", "view-c", "view-d", "view-e"]) {
      await expect(page.getByTestId(id)).toBeVisible();
    }

    const robotsMeta = page.locator('meta[name="robots"]');
    await expect(robotsMeta).toHaveAttribute("content", /noindex/);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("preserves unmodified homepage", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Development Environment Ready",
      })
    ).toBeVisible();
  });
});
