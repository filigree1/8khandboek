import { defineConfig, devices } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Laadt .env.local in process.env (Next.js doet dit voor de app, maar de
 * Playwright-runner is een los proces). Zo pikt e2e/fixtures.ts de
 * E2E_TEST_EMAIL/PASSWORD-creds op. Mini-parser, geen dotenv-dep nodig.
 * Bestaande env-vars worden niet overschreven (CI heeft voorrang).
 */
function loadEnvLocal() {
  const file = resolve(process.cwd(), ".env.local");
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvLocal();

/**
 * E2E config voor Het €8K Handboek.
 *
 * De suite draait tegen een lokale `next dev` op poort 3100 (apart van de
 * standaard 3000 dev-server, zodat een lopende dev-sessie niet in de weg zit).
 * Playwright start de server zelf als die nog niet draait.
 *
 * Sessie-afhankelijke specs (tools, historie, admin-content, account-delete)
 * hebben een ingelogde gebruiker nodig. Zonder `E2E_TEST_EMAIL` /
 * `E2E_TEST_PASSWORD` in de omgeving skippen die tests netjes — de suite
 * blijft groen. Zie e2e/README.md.
 */

const PORT = Number(process.env.E2E_PORT ?? 3100);
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Retries absorberen de inherente flakiness van testen tegen een remote
  // Supabase (sessie-cookie-race, cold-compile van de dev-server).
  retries: 2,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  timeout: 60_000,
  expect: { timeout: 10_000 },

  use: {
    baseURL: BASE_URL,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    locale: "nl-NL",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
