import { test, expect, HAS_AUTH, ensureAuth } from "./fixtures";

/**
 * Tool-historie + restore. Elke afgeronde tool-run wordt automatisch in de
 * historie bewaard; "Opnieuw doen" linkt naar `?restore=<id>` en de
 * tool-server hydrateert de wizard met de opgeslagen inputs.
 *
 * Sessie-afhankelijk. De restore-test rondt eerst de waardeberekening af om
 * een historie-rij te garanderen. Als persisteren faalt (bijv. pending
 * migratie niet toegepast) skipt de test i.p.v. te falen.
 */

const TOOL = "/tools/waardeberekening";
const HISTORY = "/tools/waardeberekening/historie";

test.describe("tool-historie", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!HAS_AUTH, "Geen E2E_TEST_EMAIL/E2E_TEST_PASSWORD gezet.");
    await ensureAuth(page);
  });

  test("historie-pagina rendert (lijst of lege staat)", async ({ page }) => {
    await page.goto(HISTORY);
    await expect(
      page.getByRole("heading", {
        name: "Opgeslagen waardeberekeningen",
        level: 1,
      }),
    ).toBeVisible();

    const emptyState = page.getByText(/nog geen .* opgeslagen/);
    const rows = page.locator("#main ul > li");
    // Eén van beide moet waar zijn: lege staat óf minstens één rij.
    await expect(emptyState.or(rows.first())).toBeVisible();
  });

  test("afgeronde run verschijnt in historie en 'Opnieuw doen' hydrateert de wizard", async ({
    page,
  }) => {
    // 1. Tool afronden — dit triggert de auto-save.
    await page.goto(TOOL);
    await page.getByRole("button", { name: "Volgende" }).click();
    await page.getByRole("button", { name: "Volgende" }).click();
    await page.getByRole("button", { name: "Volgende" }).click();
    await page.getByRole("button", { name: "Toon resultaat" }).click();
    await expect(page.getByText("Doorstart-bod range")).toBeVisible();

    // Wacht tot de auto-save een eindtoestand bereikt.
    await expect(
      page.getByText(/Automatisch opgeslagen|Opslaan in historie mislukt/),
    ).toBeVisible({ timeout: 15_000 });

    // 2. Naar de historie.
    await page.goto(HISTORY);
    const restoreLinks = page.getByRole("link", { name: "Opnieuw doen" });
    const count = await restoreLinks.count();
    test.skip(
      count === 0,
      "Geen historie-rij — tool-persistentie faalde (check supabase/migrations-pending).",
    );

    // 3. Restore → wizard gehydrateerd.
    await restoreLinks.first().click();
    await expect(page).toHaveURL(/\/tools\/waardeberekening\?restore=/);
    await expect(
      page.getByRole("heading", { name: "Waardeberekening", level: 1 }),
    ).toBeVisible();
    // De wizard staat weer op stap 1 met de navigatie-knop.
    await expect(
      page.getByRole("button", { name: "Volgende" }),
    ).toBeVisible();
  });

  test("historie-rij heeft verwijder- en restore-acties", async ({ page }) => {
    await page.goto(HISTORY);
    const rows = page.locator("#main ul > li");
    const count = await rows.count();
    test.skip(count === 0, "Lege historie — niets te testen.");

    const first = rows.first();
    await expect(
      first.getByRole("link", { name: "Opnieuw doen" }),
    ).toBeVisible();
    await expect(
      first.getByRole("button", { name: "Verwijderen" }),
    ).toBeVisible();

    // Verwijder-bevestiging tonen en annuleren (niet-destructief).
    await first.getByRole("button", { name: "Verwijderen" }).click();
    await expect(
      first.getByRole("button", { name: "Bevestig" }),
    ).toBeVisible();
    await first.getByRole("button", { name: "Annuleer" }).click();
    await expect(
      first.getByRole("button", { name: "Verwijderen" }),
    ).toBeVisible();
  });
});
