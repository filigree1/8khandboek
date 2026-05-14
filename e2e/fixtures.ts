import { test as base, expect, type Page } from "@playwright/test";

/**
 * Gedeelde test-fixtures + helpers.
 *
 * `HAS_AUTH` is true wanneer er test-credentials in de omgeving staan. De
 * sessie-afhankelijke specs gebruiken `test.skip(!HAS_AUTH, ...)` zodat ze
 * netjes overgeslagen worden (niet falen) in een omgeving zonder testaccount.
 *
 * Een testaccount aanleveren: zet `E2E_TEST_EMAIL` en `E2E_TEST_PASSWORD`
 * (een bestaande, bevestigde Supabase-user met afgeronde onboarding).
 */

export const E2E_EMAIL = process.env.E2E_TEST_EMAIL ?? "";
export const E2E_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "";
export const HAS_AUTH = E2E_EMAIL.length > 0 && E2E_PASSWORD.length > 0;

// Admin-auth heeft GEEN fallback naar het reguliere testaccount: de
// admin-content test logt in en verwacht door requireAdmin() te komen, wat
// alleen lukt als de user-email gelijk is aan ADMIN_EMAIL. Een niet-admin
// testaccount zou de test laten falen i.p.v. skippen — dus alleen actief
// wanneer E2E_ADMIN_EMAIL + E2E_ADMIN_PASSWORD expliciet gezet zijn.
export const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "";
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "";
export const HAS_ADMIN_AUTH = ADMIN_EMAIL.length > 0 && ADMIN_PASSWORD.length > 0;

/**
 * Logt in via het echte login-formulier. Wacht tot we van /login af
 * genavigeerd zijn (naar /dashboard of /onboarding, afhankelijk van de
 * onboarding-status van het account).
 */
export async function loginViaUI(
  page: Page,
  email = E2E_EMAIL,
  password = E2E_PASSWORD,
  next = "/dashboard",
): Promise<void> {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Wachtwoord").fill(password);
  await page.getByRole("button", { name: "Inloggen" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), {
    timeout: 20_000,
  });
}

/**
 * Brengt de pagina in een ingelogde staat. Faalt expliciet als er geen
 * credentials zijn — callers horen eerst `test.skip(!HAS_AUTH)` te doen.
 *
 * Verifieert dat de sessie ook echt landt: bij testen tegen een remote
 * Supabase kan de cookie-set net na de login-redirect een tik achterlopen.
 * Lukt de verificatie niet, dan wordt de login één keer opnieuw geprobeerd.
 */
export async function ensureAuth(page: Page, next = "/dashboard"): Promise<void> {
  if (!HAS_AUTH) {
    throw new Error(
      "ensureAuth() aangeroepen zonder E2E_TEST_EMAIL/E2E_TEST_PASSWORD — " +
        "gebruik test.skip(!HAS_AUTH) in de spec.",
    );
  }
  for (let attempt = 1; attempt <= 2; attempt++) {
    await loginViaUI(page, E2E_EMAIL, E2E_PASSWORD, next);
    // Bevestig de sessie: een beschermd pad mag niet terugkaatsen naar /login.
    await page.goto("/dashboard");
    if (!new URL(page.url()).pathname.startsWith("/login")) return;
    if (attempt === 2) {
      throw new Error(
        "ensureAuth: sessie landde niet na 2 pogingen — controleer dat het " +
          "testaccount een profiles-rij heeft met onboarding_completed = true.",
      );
    }
  }
}

export const test = base;
export { expect };
