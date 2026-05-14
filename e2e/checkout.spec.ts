import { test, expect } from "./fixtures";

/**
 * Checkout-flow: tier-CTA → POST /api/stripe/checkout → redirect naar de
 * Stripe-checkout-URL.
 *
 * De Stripe-call wordt op netwerkniveau gemockt (`page.route`) zodat de test
 * deterministisch is en er geen echte Stripe-sessie wordt aangemaakt. We
 * verifiëren dat het juiste `product_key` meegaat en dat de browser naar de
 * teruggegeven checkout-URL navigeert.
 */

const STRIPE_URL = "https://checkout.stripe.com/c/pay/cs_test_e2e_mock";

async function mockStripe(page: import("@playwright/test").Page) {
  const captured: { productKey?: string } = {};

  await page.route("**/api/stripe/checkout", async (route) => {
    const body = route.request().postDataJSON() as { product_key?: string };
    captured.productKey = body?.product_key;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ url: STRIPE_URL }),
    });
  });

  // Vang de redirect naar Stripe op met een stub-pagina.
  await page.route("https://checkout.stripe.com/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<!doctype html><title>Stripe Checkout (mock)</title><h1>Stripe Checkout</h1>",
    });
  });

  return captured;
}

test.describe("checkout — happy path", () => {
  test("Basis-CTA stuurt tier_basis en redirect naar Stripe", async ({
    page,
  }) => {
    const captured = await mockStripe(page);
    await page.goto("/pricing");

    await page.getByRole("button", { name: "Toegang krijgen" }).click();

    await page.waitForURL(/checkout\.stripe\.com/);
    expect(captured.productKey).toBe("tier_basis");
    await expect(
      page.getByRole("heading", { name: "Stripe Checkout" }),
    ).toBeVisible();
  });

  test("Premium-CTA stuurt tier_premium en redirect naar Stripe", async ({
    page,
  }) => {
    const captured = await mockStripe(page);
    await page.goto("/pricing");

    await page.getByRole("button", { name: "Premium toegang" }).click();

    await page.waitForURL(/checkout\.stripe\.com/);
    expect(captured.productKey).toBe("tier_premium");
  });
});

test.describe("checkout — foutafhandeling", () => {
  test("een mislukte checkout-call toont een foutmelding", async ({ page }) => {
    await page.route("**/api/stripe/checkout", async (route) => {
      await route.fulfill({
        status: 400,
        contentType: "application/json",
        body: JSON.stringify({ error: "Checkout starten mislukt." }),
      });
    });

    await page.goto("/pricing");
    await page.getByRole("button", { name: "Toegang krijgen" }).click();

    await expect(page.locator('p[role="alert"]')).toContainText(
      "Checkout starten mislukt.",
    );
    // We blijven op de pricing-pagina — geen navigatie bij een fout.
    await expect(page).toHaveURL(/\/pricing/);
  });
});
