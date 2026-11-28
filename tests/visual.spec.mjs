// Regressão visual: cada página em 390, 820 e 1440 px, nos dois temas, comparada pixel a pixel com
// as referências em tests/visual.spec.mjs-snapshots/. Só roda no CI, dentro da imagem oficial do
// Playwright (mesma versão do @playwright/test, ver quality.yml): fontes e antialiasing de outro
// sistema mudam pixels sem mudar o site. Referências novas: README, "Regressão visual".
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { expect, test } from '@playwright/test';

import { listPages } from '../scripts/pages.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PAGES = await listPages(ROOT);
// Dados reais congelados: a API do GitHub muda (estrelas, descrições) sem o site mudar.
const REPOS = JSON.parse(await readFile(new URL('fixtures/github-repos.json', import.meta.url), 'utf8'));

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
  { width: 1440, height: 900 },
];
const THEMES = ['dark', 'light'];

test.skip(process.platform !== 'linux', 'Referências geradas no Linux do CI (imagem do Playwright).');

test.use({ reducedMotion: 'reduce' });

for (const viewport of VIEWPORTS) {
  for (const theme of THEMES) {
    for (const file of PAGES) {
      const name = file.replace(/\.html$/, '').replace('/', '-');

      test(`${name} em ${viewport.width} px, tema ${theme}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
        await page.route('https://api.github.com/**', (route) => route.fulfill({ json: REPOS }));

        await page.goto(`./${file === 'index.html' ? '' : file}`);
        await page.evaluate(() => document.fonts.ready);
        // Os cards do GitHub entram antes da rolagem, para também passarem pelo reveal.
        if (file === 'index.html') await expect(page.locator('.github-card')).toHaveCount(REPOS.length);

        // Rola a página inteira: as seções se revelam e as imagens lazy carregam, como para o visitante.
        await page.evaluate(async () => {
          const step = Math.max(200, Math.floor(innerHeight * 0.8));
          for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
            scrollTo(0, y);
            await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50)));
          }
          scrollTo(0, 0);
        });
        // Tudo revelado (ui.js) e toda imagem carregada e decodificada; imagem quebrada reprova aqui.
        await expect
          .poll(() =>
            page.evaluate(
              () =>
                document.querySelectorAll('.animate:not(.animate--visible)').length +
                [...document.querySelectorAll('.section__title')].filter(
                  (title) => !title.closest('section')?.classList.contains('section--revealed'),
                ).length,
            ),
          )
          .toBe(0);
        await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));

        // As partículas são sorteadas a cada carga: o canvas sai da página (o resto do hero fica).
        // Esconder com a opção `style` não bastou: o canvas continuava saindo na captura do CI.
        await page.evaluate(() => document.getElementById('particles-canvas')?.remove());

        // threshold padrão (0.2) aceitou trocar o destaque #38bdf8 por #22d3ee; 0.05 reprova, e o
        // ruído entre execuções no CI (até 2/255 num canal) fica muito abaixo.
        await expect(page).toHaveScreenshot(`${name}-${viewport.width}-${theme}.png`, {
          fullPage: true,
          threshold: 0.05,
        });
      });
    }
  }
}
