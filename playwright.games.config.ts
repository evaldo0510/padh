import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./tests", testMatch: "padh-games.spec.ts", timeout: 120000, workers: 1,
  use: { ...devices["iPhone 13"], browserName:"chromium", baseURL:"http://127.0.0.1:8080", launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined, args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"] } },
  webServer: { command:"node scripts/gerar-icones.mjs && npm run dev -- --host 127.0.0.1 --port 8080", url:"http://127.0.0.1:8080", reuseExistingServer:true, env:{ VITE_SUPABASE_URL:"http://127.0.0.1:54321", VITE_SUPABASE_PUBLISHABLE_KEY:"playwright-public-smoke-key" } }
});
