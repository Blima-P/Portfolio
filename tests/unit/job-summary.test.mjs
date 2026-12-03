import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildSummary, countJunit, countPlaywright } from '../../scripts/job-summary.mjs';

test('countJunit separa aprovados, falhas e pulados', () => {
  const xml = `<testsuites>
    <testcase name="a"/>
    <testcase name="b"><failure message="x"/></testcase>
    <testcase name="c"><skipped/></testcase>
    <testcase name="d"></testcase>
    <testcase name="e > com sinal de maior"/>
  </testsuites>`;
  assert.deepEqual(countJunit(xml), { total: 5, failed: 1, skipped: 1 });
});

test('countPlaywright conta por projeto, inclusive em suítes aninhadas, e separa o axe', () => {
  const spec = (title, runs) => ({
    title,
    tests: runs.map(([projectName, status]) => ({ projectName, status })),
  });
  const report = {
    stats: { duration: 1000 },
    suites: [
      {
        specs: [
          spec('carrega', [
            ['desktop', 'expected'],
            ['webkit', 'flaky'],
          ]),
        ],
        suites: [
          {
            specs: [
              spec('axe: index.html, tema dark, pt-br', [
                ['desktop', 'expected'],
                ['firefox', 'unexpected'],
              ]),
              spec('axe: 404.html, tema dark, en', [['desktop', 'skipped']]),
            ],
          },
        ],
      },
    ],
  };
  const { projects, axe } = countPlaywright(report);
  assert.deepEqual(Object.fromEntries(projects), {
    desktop: { passed: 2, failed: 0, flaky: 0, skipped: 1 },
    webkit: { passed: 0, failed: 0, flaky: 1, skipped: 0 },
    firefox: { passed: 0, failed: 1, flaky: 0, skipped: 0 },
  });
  assert.deepEqual(axe, { passed: 1, flaky: 0, failed: 1 });
});

test('buildSummary mostra o Lighthouse e marca o que não rodou', () => {
  const lighthouse = {
    categories: {
      performance: { score: 0.99 },
      accessibility: { score: 1 },
      'best-practices': { score: 1 },
      seo: { score: 1 },
    },
    audits: {
      'largest-contentful-paint': { numericValue: 1234 },
      'total-blocking-time': { numericValue: 9.4 },
      'cumulative-layout-shift': { numericValue: 0.0021 },
      'total-byte-weight': { numericValue: 202752 },
    },
  };
  const md = buildSummary({ unit: null, playwright: null, lighthouse, lighthouseLink: 'https://x/rel' });
  assert.match(md, /\| Unitários \(node --test\) \| _não rodou_/);
  assert.match(md, /\| 99 \| 100 \| 100 \| 100 \| 1,23 s \| 9 ms \| 0,002 \| 198 KiB \|/);
  assert.match(md, /\[Relatório completo\]\(https:\/\/x\/rel\)/);
  assert.match(md, /\(axe-core\):\*\* _não rodou_/);

  const withAxe = buildSummary({
    unit: { total: 3, failed: 0, skipped: 1 },
    playwright: { projects: new Map(), axe: { passed: 8, flaky: 1, failed: 0 }, errors: [] },
    lighthouse: null,
  });
  assert.match(withAxe, /\| Unitários \(node --test\) \| 2 \| 0 \| – \| 1 \|/);
  assert.match(withAxe, /✅ 0 violações em 9 verificações.*; 1 só passaram na segunda tentativa/);
  assert.match(withAxe, /### Lighthouse[^\n]*\n\n_não rodou_/);
});

test('sem testes (servidor que não subiu) e Lighthouse que falhou não aparecem como sucesso', () => {
  const playwright = countPlaywright({
    suites: [],
    errors: [{ message: 'Error: Timed out waiting 60000ms from config.webServer.\n  at ...' }],
  });
  const md = buildSummary({ unit: null, playwright, lighthouse: null, lighthouseOutcome: 'failure' });
  assert.match(md, /\| Playwright \| _não rodou_/);
  assert.match(md, /fora dos testes:\*\* `Error: Timed out waiting 60000ms from config.webServer.`/);
  assert.match(md, /\(axe-core\):\*\* _não rodou_/);
  assert.match(md, /❌ A etapa falhou antes de publicar o relatório/);

  const failing = buildSummary({
    playwright: { projects: new Map(), axe: { passed: 3, flaky: 0, failed: 1 }, errors: [] },
  });
  assert.match(failing, /❌ 1 de 4 verificações falharam \(violação ou erro/);
});
