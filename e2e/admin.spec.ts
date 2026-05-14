import {
  test,
  expect,
  HAS_ADMIN_AUTH,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  loginViaUI,
} from "./fixtures";

/**
 * Admin-area: de /admin/* routes zitten achter requireAdmin() (single-admin
 * via ADMIN_EMAIL). De guard-test draait altijd; de content-test vereist
 * admin-credentials (E2E_ADMIN_EMAIL/E2E_ADMIN_PASSWORD).
 */

test.describe("admin — guards", () => {
  test("onuitgelogd → /admin/feedback redirect naar /login", async ({
    page,
  }) => {
    await page.goto("/admin/feedback");
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByRole("heading", { name: "Inloggen", level: 1 }),
    ).toBeVisible();
  });
});

test.describe("admin — feedback-dashboard", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(
      !HAS_ADMIN_AUTH,
      "Geen E2E_ADMIN_EMAIL/E2E_ADMIN_PASSWORD gezet.",
    );
    await loginViaUI(page, ADMIN_EMAIL, ADMIN_PASSWORD, "/admin/feedback");
  });

  test("admin ziet het tool-feedback overzicht", async ({ page }) => {
    await page.goto("/admin/feedback");
    await expect(
      page.getByRole("heading", { name: "Tool-feedback", level: 1 }),
    ).toBeVisible();
    // De drie stat-kaarten bovenaan.
    await expect(page.getByText("Totaal rijen")).toBeVisible();
    await expect(page.getByText("Gemiddelde score")).toBeVisible();
    await expect(page.getByText("Tools met feedback")).toBeVisible();
  });
});
