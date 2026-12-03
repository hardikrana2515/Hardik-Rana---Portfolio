import { expect, test } from "@playwright/test";

test.describe("PRT-01C wordmark construction laboratory", () => {
  test("renders all nine views (A-I), ten instances, Brass accent, and noindex on desktop", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/prototype/identity/wordmark");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "HARDIK RANA — Complete Wordmark",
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

    const wm01 = page.locator('[data-wordmark-id="WM01-I01"]').first();
    await expect(wm01.locator("[data-instance-id]")).toHaveCount(10);
    await expect(wm01.locator('[data-accent="m02-crossbar"]')).toHaveCount(1);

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
    await page.goto("/prototype/identity/wordmark");

    await expect(page.getByTestId("view-b")).toBeVisible();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
