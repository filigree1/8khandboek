import { test, expect } from "./fixtures";

/**
 * Pricing.
 *
 * AFWIJKING VAN DE BRIEF: de brief noemde varianten-routes `/a` `/b` `/c`
 * met verschillende prijzen. Die bestaan niet — er is één `/pricing`-pagina
 * plus een pricing-sectie op de landing. Deze spec test de echte pagina's.
 * Zie docs/ralph/questions.md.
 */

test.describe("pricing — /pricing pagina", () => {
  test("toont beide tiers met hun prijzen", async ({ page }) => {
    await page.goto("/pricing");

    await expect(
      page.getByRole("heading", { name: "Basis", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Premium", exact: true }),
    ).toBeVisible();

    await expect(page.getByText("€297", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("€797", { exact: true }).first()).toBeVisible();
  });

  test("toont de twee checkout-CTA's", async ({ page }) => {
    await page.goto("/pricing");
    await expect(
      page.getByRole("button", { name: "Toegang krijgen" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Premium toegang" }),
    ).toBeVisible();
  });

  test("toont de chat-bundels sectie", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.getByText("Chat-bundels")).toBeVisible();
    await expect(page.getByText("Later upgraden naar Premium")).toBeVisible();
  });
});

test.describe("pricing — landing pricing-sectie", () => {
  test("landing toont pricing-kaarten met CTA's", async ({ page }) => {
    await page.goto("/");
    const basisCta = page.getByRole("button", { name: "Toegang krijgen" });
    await basisCta.scrollIntoViewIfNeeded();
    await expect(basisCta).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Premium toegang" }),
    ).toBeVisible();
    await expect(page.getByText("€297", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("€797", { exact: true }).first()).toBeVisible();
  });
});

test.describe("pricing — geen varianten-routing", () => {
  // Documenteert dat /a /b /c geen bestaande routes zijn (geen A/B-prijs-
  // systeem in de codebase). Als hier ooit varianten bijkomen, faalt deze
  // test bewust en moet de suite uitgebreid worden.
  for (const variant of ["/a", "/b", "/c"]) {
    test(`${variant} bestaat niet (404)`, async ({ page }) => {
      const res = await page.goto(variant);
      expect(res?.status()).toBe(404);
    });
  }
});
