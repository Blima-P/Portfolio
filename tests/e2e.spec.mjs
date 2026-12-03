// Fluxo do recrutador de ponta a ponta, como uma pessoa usaria o site, nos três motores (Chromium,
// Gecko e WebKit): hero → projeto em destaque → estudo de caso → volta aos projetos → currículo →
// copiar e-mail → trocar o idioma e recarregar. Cada passo depende do anterior; os detalhes de cada
// peça ficam no smoke.
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://api.github.com/**', (route) => route.fulfill({ json: [] }));
});

test('recrutador: do hero ao contato, com estudo de caso, currículo e idioma salvo', async ({
  page,
  context,
  browserName,
  isMobile,
}) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);

  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pedro Braga');

  // O CTA principal leva aos projetos, e o SocialTech abre a seção em destaque.
  await page.locator('.hero__buttons a[href="#projects"]').click();
  await expect(page).toHaveURL(/#projects$/);
  const featured = page.locator('.project-card--featured');
  await expect(featured).toHaveAttribute('id', 'socialtech');
  await expect(featured).toBeInViewport({ ratio: 0.1 });

  await featured.locator('.project-card__case').click();
  await expect(page).toHaveURL(/projetos\/socialtech\.html$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('SocialTech');

  // "Voltar aos projetos" devolve à seção, não ao topo da página.
  await page.locator('.case__back').first().click();
  await expect(page).toHaveURL(/index\.html#projects$/);
  await expect(page.locator('#projects')).toBeInViewport({ ratio: 0.1 });

  // O currículo abre em outra aba e o navegador recebe o PDF (não basta abrir uma aba qualquer).
  const cv = page.locator('.hero__cv');
  const href = new URL(await cv.getAttribute('href'), page.url()).href;
  if (isMobile) await page.evaluate(() => window.scrollTo(0, 0));
  const pdf = context.waitForEvent('response', (res) => res.url() === href);
  const [tab] = await Promise.all([context.waitForEvent('page'), cv.click()]);
  const response = await pdf;
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/pdf');
  expect(response.frame().page()).toBe(tab);
  await tab.close();

  await page.locator('#copy-email').click();
  await expect(page.locator('#copy-email-status')).toHaveText('E-mail copiado para a área de transferência.');
  if (browserName === 'chromium') {
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('pbl0812@gmail.com');
  }

  // A escolha de idioma vale para a próxima visita.
  await page.locator('#lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#copy-email')).toHaveText('Copy email');
  await expect(page.locator('.hero__buttons a[href="#projects"]')).toHaveText('View Projects');

  expect(errors).toEqual([]);
});
