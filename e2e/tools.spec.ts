import { test, expect, HAS_AUTH, ensureAuth } from "./fixtures";
import type { Page } from "@playwright/test";

/**
 * Happy paths voor de drie nieuwe tools. Sessie-afhankelijk: vereist een
 * ingelogd account met afgeronde onboarding (anders skip).
 *
 * - Waardeberekening: 4-staps wizard → resultaat (geen legal-gate).
 * - Pauliana-scanner: legal-gate → flow kiezen → 3 transacties → factoren.
 * - Aansprakelijkheid-check: legal-gate → 6 categorieën → factoren.
 *
 * De wizards starten met ingevulde defaults, dus de happy path is "klik
 * door". We asserten dat de resultaat-view rendert, niet de exacte cijfers
 * (die staan in de unit-tests van lib/tools/*).
 */

async function acceptLegalGate(page: Page) {
  // De gate toont een checkbox + "Doorgaan naar de tool"-knop.
  const checkbox = page.getByRole("checkbox");
  await checkbox.waitFor({ state: "visible", timeout: 15_000 });
  await checkbox.check();
  await page.getByRole("button", { name: "Doorgaan naar de tool" }).click();
}

test.describe("tools — waardeberekening", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!HAS_AUTH, "Geen E2E_TEST_EMAIL/E2E_TEST_PASSWORD gezet.");
    await ensureAuth(page);
  });

  test("doorloopt de 4-staps wizard tot het resultaat", async ({ page }) => {
    await page.goto("/tools/waardeberekening");
    await expect(
      page.getByRole("heading", { name: "Waardeberekening", level: 1 }),
    ).toBeVisible();

    // Stap 1 → 2 → 3 → 4
    await page.getByRole("button", { name: "Volgende" }).click();
    await page.getByRole("button", { name: "Volgende" }).click();
    await page.getByRole("button", { name: "Volgende" }).click();
    // Stap 4 → resultaat
    await page.getByRole("button", { name: "Toon resultaat" }).click();

    await expect(page.getByText("Doorstart-bod range")).toBeVisible();
    await expect(page.getByText("Liquidatie", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Gezonde exit", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Bewerk inputs/ }),
    ).toBeVisible();
  });
});

test.describe("tools — pauliana-scanner", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!HAS_AUTH, "Geen E2E_TEST_EMAIL/E2E_TEST_PASSWORD gezet.");
    await ensureAuth(page);
  });

  test("legal-gate → flow → 3 transacties → factoren", async ({ page }) => {
    await page.goto("/tools/pauliana-scanner");
    await expect(
      page.getByRole("heading", { name: "Pauliana-scanner", level: 1 }),
    ).toBeVisible();

    await acceptLegalGate(page);

    // Flow kiezen.
    await page
      .getByRole("button", { name: /Ik wil preventief checken/ })
      .click();

    // Drie transacties toevoegen (handmatige invoer is de default-tab).
    const addRow = page.getByRole("button", { name: "Voeg transactie toe" });
    await addRow.click();
    await addRow.click();
    await addRow.click();
    await expect(page.getByText("3 transacties ingevoerd")).toBeVisible();

    // Analyse.
    await page.getByRole("button", { name: "Toon factoren" }).click();

    await expect(page.getByText("Transacties geanalyseerd")).toBeVisible();
    await expect(page.getByText("Scope-periode")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Bewerk inputs/ }),
    ).toBeVisible();
  });
});

test.describe("tools — aansprakelijkheid-check", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!HAS_AUTH, "Geen E2E_TEST_EMAIL/E2E_TEST_PASSWORD gezet.");
    await ensureAuth(page);
  });

  test("legal-gate → 6 categorieën → factor-output", async ({ page }) => {
    await page.goto("/tools/aansprakelijkheid-check");
    await expect(
      page.getByRole("heading", {
        name: "Aansprakelijkheid-quickcheck",
        level: 1,
      }),
    ).toBeVisible();

    await acceptLegalGate(page);

    // 6 stappen: 5x "Volgende", dan "Toon factoren".
    for (let i = 0; i < 5; i++) {
      await page.getByRole("button", { name: "Volgende" }).click();
    }
    await page.getByRole("button", { name: "Toon factoren" }).click();

    await expect(page.getByText("Aanwezige factoren")).toBeVisible();
    await expect(page.getByText("Onbekend", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Bewerk antwoorden/ }),
    ).toBeVisible();
  });
});
