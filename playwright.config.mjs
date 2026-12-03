import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
// IPv4 explícito: "localhost" escuta só em ::1 no Windows e o Firefox às vezes tenta 127.0.0.1 (conexão recusada).
const HOST = '127.0.0.1';
// Mesmo prefixo do GitHub Pages: um caminho absoluto ("/css/x.css") dá 404 aqui, como daria no ar.
const BASE_URL = `http://${HOST}:${PORT}/Portfolio/`;

export default defineConfig({
  testDir: 'tests',
  // Testes de scripts rodam no node --test (npm run test:unit), sem navegador.
  testIgnore: 'unit/**',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // O JSON alimenta o resumo do job no CI (scripts/job-summary.mjs).
  reporter: [
    ...(process.env.CI ? [['list'], ['github']] : [['list']]),
    ['json', { outputFile: 'reports/playwright.json' }],
  ],
  use: {
    baseURL: BASE_URL,
    // Idioma principal do site; o teste de detecção troca o locale explicitamente.
    locale: 'pt-BR',
    trace: 'retain-on-failure',
  },
  // Regressão visual (tests/visual.spec.mjs) só no projeto "visual", fora do npm run verify: as
  // referências valem para o Linux do CI. No CI, uma referência faltando reprova em vez de ser criada.
  updateSnapshots: process.env.CI ? 'none' : 'missing',
  projects: [
    { name: 'desktop', testIgnore: ['unit/**', 'visual.spec.mjs'], use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', testIgnore: ['unit/**', 'visual.spec.mjs'], use: { ...devices['Pixel 7'] } },
    // Os mesmos smoke e e2e nos motores do Firefox (Gecko) e do Safari (WebKit).
    { name: 'firefox', testIgnore: ['unit/**', 'visual.spec.mjs'], use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testIgnore: ['unit/**', 'visual.spec.mjs'], use: { ...devices['Desktop Safari'] } },
    // Larguras definidas no próprio teste; escala 1 mantém as referências leves.
    {
      name: 'visual',
      testMatch: 'visual.spec.mjs',
      use: { ...devices['Desktop Chrome'], deviceScaleFactor: 1 },
    },
  ],
  webServer: {
    command: `node scripts/serve-site.mjs --host ${HOST} --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
  },
});
