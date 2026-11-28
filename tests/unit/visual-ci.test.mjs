// A regressão visual só vale com o navegador que gerou as referências: a imagem do job "visual" tem de
// ser a da mesma versão do @playwright/test (um bump do Dependabot sem atualizar a imagem reprova aqui).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const read = (file) => readFile(new URL(`../../${file}`, import.meta.url), 'utf8');

test('imagem do job visual na mesma versão do @playwright/test', async () => {
  const [pkg, lock, workflow] = await Promise.all([
    read('package.json').then(JSON.parse),
    read('package-lock.json').then(JSON.parse),
    read('.github/workflows/quality.yml'),
  ]);
  const declared = pkg.devDependencies['@playwright/test'];
  const installed = lock.packages['node_modules/@playwright/test'].version;
  assert.match(declared, /^\d+\.\d+\.\d+$/, 'versão exata, sem ^ ou ~');
  assert.equal(installed, declared);

  const images = [...workflow.matchAll(/image:\s*mcr\.microsoft\.com\/playwright:v([^\s-]+)-\w+/g)];
  assert.equal(images.length, 1, 'uma imagem do Playwright no quality.yml');
  assert.equal(images[0][1], installed);
});
