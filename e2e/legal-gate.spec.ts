import { test, expect, HAS_AUTH, ensureAuth } from "./fixtures";

/**
 * Legal-gate: de pre-tool acceptatie-modal voor de factor-tools
 * (pauliana-scanner, aansprakelijkheid-check). De gate blokkeert de
 * tool-content tot de gebruiker de checkbox aanvinkt en accepteert, en
 * onthoudt de acceptatie per-tool in localStorage.
 *
 * Sessie-afhankelijk: de tool-pagina's zitten achter requireAuth().
 */

const TOOL_PATH = "/tools/pauliana-scanner";
const STORAGE_KEY = "8khb:legal-gate:pauliana-scanner";

test.describe("legal-gate", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!HAS_AUTH, "Geen E2E_TEST_EMAIL/E2E_TEST_PASSWORD gezet.");
    await ensureAuth(page);
  });

  test("blokkeert de tool tot acceptatie", async ({ page }) => {
    await page.goto(TOOL_PATH);

    // Gate zichtbaar, tool-content (flow-selector) nog niet.
    const accept = page.getByRole("button", { name: "Doorgaan naar de tool" });
    await expect(accept).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Ik wil preventief checken/ }),
    ).toBeHidden();

    // De accepteer-knop is disabled tot de checkbox aan staat.
    await expect(accept).toBeDisabled();
    await page.getByRole("checkbox").check();
    await expect(accept).toBeEnabled();

    await accept.click();

    // Nu is de tool-content zichtbaar.
    await expect(
      page.getByRole("button", { name: /Ik wil preventief checken/ }),
    ).toBeVisible();
  });

  test("acceptatie blijft behouden na een refresh", async ({ page }) => {
    await page.goto(TOOL_PATH);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Doorgaan naar de tool" }).click();
    await expect(
      page.getByRole("button", { name: /Ik wil preventief checken/ }),
    ).toBeVisible();

    // localStorage-sleutel is gezet.
    const stored = await page.evaluate(
      (key) => window.localStorage.getItem(key),
      STORAGE_KEY,
    );
    expect(stored).toBeTruthy();

    // Na een volledige reload verschijnt de gate niet opnieuw.
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Doorgaan naar de tool" }),
    ).toBeHidden();
    await expect(
      page.getByRole("button", { name: /Ik wil preventief checken/ }),
    ).toBeVisible();
  });

  test("gewiste localStorage toont de gate opnieuw", async ({ page }) => {
    await page.goto(TOOL_PATH);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Doorgaan naar de tool" }).click();
    await expect(
      page.getByRole("button", { name: /Ik wil preventief checken/ }),
    ).toBeVisible();

    await page.evaluate(
      (key) => window.localStorage.removeItem(key),
      STORAGE_KEY,
    );
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Doorgaan naar de tool" }),
    ).toBeVisible();
  });
});
