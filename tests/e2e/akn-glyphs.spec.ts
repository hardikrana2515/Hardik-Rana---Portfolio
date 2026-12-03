import { expect, test } from "@playwright/test";

test.describe("PRT-01B.2 A, K & N glyph laboratory", () => {
  test("renders all nine views (A-I) on desktop without errors or overflow", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/prototype/identity/akn-glyphs");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Custom A, K & N Glyph Engineering",
      })
    ).toBeVisible();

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
    ]) {
      await expect(page.getByTestId(id)).toBeVisible();
    }

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/
    );

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("renders cleanly on 390px mobile without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/prototype/identity/akn-glyphs");

    await expect(page.getByTestId("view-f")).toBeVisible();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
