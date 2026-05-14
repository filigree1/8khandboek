import { test, expect, HAS_AUTH, ensureAuth } from "./fixtures";

/**
 * Account-verwijdering (AVG art. 17).
 *
 * BELANGRIJK: deze spec voert de verwijdering NIET echt uit — dat zou het
 * testaccount vernietigen. We testen:
 *  1. de API-guard (onuitgelogd → 401), altijd;
 *  2. de twee-staps bevestig-UI op /profiel (sessie-afhankelijk), waarbij we
 *     bij de bevestiging stoppen en annuleren.
 *
 * De PII-scrub zelf (tool_feedback.user_id + contact_email → null,
 * purchases.user_id → null, overige tabellen gewist) zit in de route
 * handler `app/api/account/delete/route.ts` en wordt daar afgedwongen.
 */

test.describe("account-delete — API guard", () => {
  test("POST /api/account/delete zonder sessie → 401", async ({ request }) => {
    const res = await request.post("/api/account/delete");
    expect(res.status()).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("not_authenticated");
  });
});

test.describe("account-delete — bevestig-flow", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!HAS_AUTH, "Geen E2E_TEST_EMAIL/E2E_TEST_PASSWORD gezet.");
    await ensureAuth(page);
  });

  test("twee-staps bevestiging tonen en annuleren (niet-destructief)", async ({
    page,
  }) => {
    await page.goto("/profiel");

    // Stap 1: de verwijder-link.
    const trigger = page.getByRole("button", { name: "Account verwijderen" });
    await expect(trigger).toBeVisible();
    await trigger.click();

    // Stap 2: het bevestig-paneel met waarschuwing.
    await expect(
      page.getByText("Weet je zeker dat je je account wilt verwijderen?"),
    ).toBeVisible();
    await expect(
      page.getByText(/Aankoopgegevens blijven 7 jaar bewaard/),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Ja, verwijder" }),
    ).toBeVisible();

    // We annuleren — het account blijft bestaan.
    await page.getByRole("button", { name: "Annuleren" }).click();
    await expect(
      page.getByRole("button", { name: "Account verwijderen" }),
    ).toBeVisible();
    await expect(
      page.getByText("Weet je zeker dat je je account wilt verwijderen?"),
    ).toBeHidden();
  });
});
