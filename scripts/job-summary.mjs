// Resumo do job de qualidade para a página da execução no GitHub Actions ($GITHUB_STEP_SUMMARY):
// testes unitários, Playwright por projeto (com o axe à parte) e Lighthouse CI da home. Lê o que as
// etapas anteriores deixaram; o que faltar (uma etapa que falhou antes) aparece como "não rodou".
//
// Uso: node scripts/job-summary.mjs [--reports reports]
// O Lighthouse vem das saídas da action (LHCI_MANIFEST e LHCI_LINKS, em JSON).
import { appendFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const NOT_RUN = '_não rodou_';

/** Contagem do JUnit do `node --test`: casos, falhas e pulados. */
export function countJunit(xml) {
  const cases = xml.match(/<testcase\b(?:[^>"]|"[^"]*")*?(\/>|>[\s\S]*?<\/testcase>)/g) ?? [];
  return {
    total: cases.length,
    failed: cases.filter((c) => /<failure\b/.test(c)).length,
    skipped: cases.filter((c) => /<skipped\b/.test(c)).length,
  };
}

/** Contagem do relatório JSON do Playwright por projeto, separando os testes do axe. */
export function countPlaywright(report) {
  const projects = new Map();
  const axe = { passed: 0, flaky: 0, failed: 0 };
  const walk = (suite) => {
    for (const spec of suite.specs ?? []) {
      for (const run of spec.tests) {
        const row = projects.get(run.projectName) ?? { passed: 0, failed: 0, flaky: 0, skipped: 0 };
        const key = { expected: 'passed', unexpected: 'failed', flaky: 'flaky', skipped: 'skipped' }[
          run.status
        ];
        row[key] += 1;
        projects.set(run.projectName, row);
        if (spec.title.startsWith('axe:') && key !== 'skipped') axe[key] += 1;
      }
    }
    for (const child of suite.suites ?? []) walk(child);
  };
  for (const suite of report.suites ?? []) walk(suite);
  // Erros fora dos testes (servidor que não subiu, erro de configuração): o relatório vem sem suítes.
  const errors = (report.errors ?? []).map((error) => error.message?.split('\n')[0] ?? String(error));
  return { projects, axe, errors };
}

const decimal = (value, digits) => value.toFixed(digits).replace('.', ',');
const pct = (score) => (score == null ? '–' : Math.round(score * 100));

/**
 * Monta o Markdown. `lighthouse` é a execução representativa (JSON do Lighthouse) ou `null`;
 * `lighthouseOutcome` é o resultado da etapa no Actions (success, failure, skipped).
 */
export function buildSummary({ unit, playwright, lighthouse, lighthouseLink, lighthouseOutcome }) {
  const lines = ['## Qualidade', ''];

  lines.push('### Testes', '');
  lines.push('| Suíte | Aprovados | Falhas | Instáveis | Pulados |', '| --- | ---: | ---: | ---: | ---: |');
  if (unit) {
    lines.push(
      `| Unitários (node --test) | ${unit.total - unit.failed - unit.skipped} | ${unit.failed} | – | ${unit.skipped} |`,
    );
  } else {
    lines.push(`| Unitários (node --test) | ${NOT_RUN} | | | |`);
  }
  if (playwright?.projects.size) {
    for (const [name, row] of playwright.projects) {
      lines.push(`| Playwright: ${name} | ${row.passed} | ${row.failed} | ${row.flaky} | ${row.skipped} |`);
    }
  } else {
    lines.push(`| Playwright | ${NOT_RUN} | | | |`);
  }
  lines.push('');
  if (playwright?.errors.length) {
    lines.push(
      `**Erros do Playwright fora dos testes:** ${playwright.errors.map((e) => `\`${e}\``).join('; ')}`,
      '',
    );
  }
  const axe = playwright?.axe ?? { passed: 0, flaky: 0, failed: 0 };
  const axeTotal = axe.passed + axe.flaky + axe.failed;
  let axeLine;
  if (!axeTotal) axeLine = NOT_RUN;
  else if (axe.failed)
    axeLine = `❌ ${axe.failed} de ${axeTotal} verificações falharam (violação ou erro: veja o log)`;
  else axeLine = `✅ 0 violações em ${axeTotal} verificações (páginas × temas × idiomas × navegadores)`;
  if (axe.flaky) axeLine += `; ${axe.flaky} só passaram na segunda tentativa`;
  lines.push(`**Acessibilidade (axe-core):** ${axeLine}.`, '');
  lines.push('### Lighthouse (home, mobile, execução representativa de 3)', '');
  if (lighthouse) {
    const c = lighthouse.categories;
    const a = lighthouse.audits;
    lines.push(
      '| Desempenho | Acessibilidade | Boas práticas | SEO | LCP | TBT | CLS | Peso |',
      '| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
      `| ${pct(c.performance?.score)} | ${pct(c.accessibility?.score)} | ${pct(c['best-practices']?.score)} | ${pct(c.seo?.score)} | ${decimal(a['largest-contentful-paint'].numericValue / 1000, 2)} s | ${Math.round(a['total-blocking-time'].numericValue)} ms | ${decimal(a['cumulative-layout-shift'].numericValue, 3)} | ${Math.round(a['total-byte-weight'].numericValue / 1024)} KiB |`,
      '',
    );
    if (lighthouseLink)
      lines.push(`[Relatório completo](${lighthouseLink}) (armazenamento temporário do Lighthouse CI).`, '');
  } else if (lighthouseOutcome === 'failure') {
    lines.push('❌ A etapa falhou antes de publicar o relatório: veja o log.', '');
  } else {
    lines.push(NOT_RUN, '');
  }
  return lines.join('\n');
}

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return null;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({
    options: { reports: { type: 'string', default: 'reports' } },
  });
  const unitXml = await readFile(path.join(values.reports, 'unit.xml'), 'utf8').catch(() => null);
  const report = await readJson(path.join(values.reports, 'playwright.json'));
  const parse = (text, fallback) => {
    try {
      return JSON.parse(text);
    } catch {
      return fallback;
    }
  };
  const manifest = parse(process.env.LHCI_MANIFEST, []);
  const representative = manifest.find((run) => run.isRepresentativeRun);
  const links = parse(process.env.LHCI_LINKS, {});
  const markdown = buildSummary({
    unit: unitXml && countJunit(unitXml),
    playwright: report && countPlaywright(report),
    lighthouse: representative && (await readJson(representative.jsonPath)),
    lighthouseLink: representative && links[representative.url],
    lighthouseOutcome: process.env.LHCI_OUTCOME,
  });
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
  else console.log(markdown);
}
