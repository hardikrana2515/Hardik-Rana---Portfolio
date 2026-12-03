import { expect, test } from "@playwright/test";

test.describe("PRT-01E.1 M02 decomposition & raster equivalence", () => {
  test("renders all nine views (A-I) and computes browser-native raster diff matrix", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/prototype/identity/m02-decomposition");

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

    const table = page.getByTestId("raster-diff-table");
    await expect(table).toBeVisible();

    const rowTexts = await table.locator("tbody tr").allInnerTexts();
    expect(rowTexts.length).toBe(42);
    console.log("RASTER_DIFF_MATRIX:\n" + rowTexts.join("\n"));

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/
    );

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("renders cleanly on 390px mobile without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/prototype/identity/m02-decomposition");
    await expect(page.getByTestId("raster-diff-table")).toBeVisible();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
