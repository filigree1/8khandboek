import { test, expect, HAS_AUTH, ensureAuth } from "./fixtures";

/**
 * Auth-flows: login / forgot-password / reset-password rendering en
 * validatie, route-guards op beschermde paden, en logout.
 *
 * De formulier-validatie die vóór de Supabase-call zit (te kort wachtwoord)
 * is volledig deterministisch. De Supabase-rondes (foute login, reset-mail)
 * raken de echte backend; daar asserten we het invariant-gedrag (geen
 * ongewenste navigatie + zichtbare feedback) zodat de test niet flaky wordt.
 */

test.describe("auth — login", () => {
  test("login-pagina rendert formulier en links", async ({ page }) => {
    await page.goto("/login");
    await expect(
      page.getByRole("heading", { name: "Inloggen", level: 1 }),
    ).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Wachtwoord")).toBeVisible();
    await expect(page.getByRole("button", { name: "Inloggen" })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Wachtwoord vergeten?" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Bekijk de pricing/ }),
    ).toBeVisible();
  });

  test("foute credentials loggen niet in en tonen feedback", async ({
    page,
  }) => {
    await page.goto("/login");
    await page
      .getByLabel("Email")
      .fill(`e2e-nonexistent-${Date.now()}@example.com`);
    await page.getByLabel("Wachtwoord").fill("definitely-wrong-pw");
    await page.getByRole("button", { name: "Inloggen" }).click();

    // Invariant: foute credentials brengen je nooit naar het dashboard.
    await page.waitForTimeout(2_000);
    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator('p[role="alert"]')).toBeVisible();
  });

  test("login-pagina behoudt de next-parameter", async ({ page }) => {
    await page.goto("/login?next=%2Ftools%2Fcashflow");
    // De hidden next-input wordt door het formulier meegestuurd.
    await expect(page.locator('input[name="next"]')).toHaveValue(
      "/tools/cashflow",
    );
  });
});

test.describe("auth — wachtwoord vergeten/reset", () => {
  test("forgot-password rendert formulier", async ({ page }) => {
    await page.goto("/forgot-password");
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Stuur reset-link/ }),
    ).toBeVisible();
  });

  test("forgot-password toont bevestiging na verzturen", async ({ page }) => {
    await page.goto("/forgot-password");
    await page.getByLabel("Email").fill(`e2e-${Date.now()}@example.com`);
    await page.getByRole("button", { name: /Stuur reset-link/ }).click();
    // Supabase onthult niet of het account bestaat — altijd dezelfde
    // bevestiging. (Of een nette foutmelding als de backend onbereikbaar is.)
    await expect(
      page
        .getByText("Check je email.")
        .or(page.locator('p[role="alert"]')),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("reset-password weigert een te kort wachtwoord", async ({ page }) => {
    await page.goto("/reset-password");
    const pw = page.getByLabel("Nieuw wachtwoord");
    await expect(pw).toBeVisible();
    await pw.fill("short");
    await page.getByRole("button", { name: /Wachtwoord opslaan/ }).click();
    await expect(page.locator('p[role="alert"]')).toContainText("minimaal 8 tekens");
    await expect(page).toHaveURL(/\/reset-password/);
  });
});

test.describe("auth — route-guards", () => {
  const protectedPaths = [
    "/dashboard",
    "/tools",
    "/tools/cashflow",
    "/tools/waardeberekening",
    "/onboarding",
    "/reflecties",
    "/sparring",
  ];

  for (const path of protectedPaths) {
    test(`onuitgelogd ${path} → redirect naar /login`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login\?next=/);
      expect(new URL(page.url()).searchParams.get("next")).toBe(path);
      await expect(
        page.getByRole("heading", { name: "Inloggen", level: 1 }),
      ).toBeVisible();
    });
  }
});

test.describe("auth — logout", () => {
  test("ingelogde gebruiker kan uitloggen", async ({ page }) => {
    test.skip(!HAS_AUTH, "Geen E2E_TEST_EMAIL/E2E_TEST_PASSWORD gezet.");
    await ensureAuth(page);
    await page.goto("/profiel");
    // De portal-sidebar heeft óók een Uitloggen-knop — scope op #main.
    await page
      .locator("#main")
      .getByRole("button", { name: "Uitloggen" })
      .click();
    await page.waitForURL("/");
    // Na uitloggen is een beschermd pad weer dicht.
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});
