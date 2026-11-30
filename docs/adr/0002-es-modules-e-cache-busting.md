# 0002 — ES Modules e cache-busting por hash do conteúdo

- **Status:** aceita
- **Data da decisão:** 10/11/2026 (M2, [#10]); registrada retroativamente em 30/11/2026
- **Decisor:** Pedro Braga de Lima
- **Relacionada:** [ADR 0001](0001-html-css-js-puro-sem-build.md) (sem etapa de build)

## Contexto

Ao fim do M1, a home carregava 11 scripts clássicos no fim do `<body>`, sem `defer`, compartilhando
variáveis globais. A ordem das tags era a única declaração de dependência, e nada impedia um script
de sobrescrever o nome de outro.

O segundo problema apareceu em produção. O GitHub Pages responde com `Cache-Control: max-age=600`,
e o site não controla esses cabeçalhos. Segundo o [#10], após a publicação do [#9] (correção do
deslocamento do hero durante a digitação), um F5 trouxe o HTML novo com o JavaScript antigo ainda no
cache, e a correção parecia não ter funcionado. Sem etapa de build (ADR 0001), não havia bundler
para gerar nomes de arquivo com hash.

## Decisão

**ES Modules nativos**

1. Cada página tem um único `<script type="module">` de entrada: `main.js` na home ([#10]),
   `case.js` nos estudos de caso ([#81]) e `not-found.js` na 404 ([#90]). As funcionalidades ficam
   em módulos próprios, importados explicitamente pela entrada.
2. **Nenhuma variável global nova.** O smoke test compara as chaves enumeráveis de `window` da home,
   após a carga inicial, com as de um `iframe` limpo ([#10]).
3. O terminal é carregado com `import()` só na primeira abertura.
4. Os textos ficam em `translations.js`, um módulo **puro** (sem `window`, `document` ou
   `localStorage`), importado pelo navegador e pelo verificador de i18n em Node
   ([ADR 0003](0003-i18n-html-estatico-e-paridade.md)).

**Cache-busting pelo conteúdo** (`scripts/stamp-assets.mjs`)

1. Referências relativas a arquivos de `css/` e `js/` nas páginas listadas e `import`s relativos
   de `.js` dos módulos alcançáveis a partir delas recebem `?v=<hash>`: os 8 primeiros caracteres
   hexadecimais do SHA-256 do texto do arquivo, normalizado e sem os `?v=` existentes.
2. O hash de um módulo **incorpora as versões dos módulos que ele importa**: se `translations.js`
   muda, `i18n.js` e `main.js` também ganham URL nova, e o navegador não junta versões diferentes.
   Por isso um módulo pode ganhar URL nova sem ter sido editado.
3. Finais de linha são normalizados (CRLF → LF) antes do hash: Windows e CI chegam ao mesmo valor.
4. A mesma referência recebe o mesmo `?v=` em todo o site, mesmo quando páginas em pastas diferentes
   apontam para o arquivo por caminhos relativos diferentes ([#79]).
5. `npm run stamp:check` faz parte do `npm run verify`: referência desatualizada reprova no CI.
6. O mesmo script atualiza os hashes do `script-src` da Content-Security-Policy com o SHA-256 de cada
   script inline executável, e o `stamp:check` reprova hash desatualizado ([#131]).

## Consequências

**Positivas**

- Dependências explícitas (`import`), escopo isolado por módulo e execução adiada por padrão.
- Depois de um deploy, arquivos sem mudança (nem nas dependências) continuam no cache.
- Funções puras dos módulos podem ser testadas em Node; o [#135] expandiu os testes unitários
  (i18n, terminal e verificadores).
- Editar o script inline sem atualizar o hash da CSP falha no CI, em vez de o navegador bloquear o
  script em silêncio.

**Negativas (aceitas)**

- ES Modules não carregam via `file://`: o site precisa de servidor HTTP. `npm run serve` usa
  `scripts/serve-site.mjs`, que serve sob `/Portfolio/` como o GitHub Pages ([#79]).
- Toda mudança que afeta essas versões precisa de `npm run stamp` (o `npm run format` já roda o
  Prettier e depois o stamp).
- Os imports formam uma cascata de requisições (sem bundler); o terminal fica fora da carga inicial.
- Os arquivos versionados contêm o `?v=` gerado, o que suja diffs de mudanças pequenas.

## Alternativas à decisão

- **Bundler com nomes de arquivo com hash (Vite, esbuild):** resolve o cache, mas é a etapa de build
  que a ADR 0001 descarta.
- **Versão por data ou commit do deploy:** invalida todos os arquivos a cada publicação e exige
  atualizar as referências a cada publicação.
- **Confiar no `max-age=600`:** foi o que causou o problema; não há como mudar os cabeçalhos no
  GitHub Pages.
- **Manter scripts clássicos com um namespace global (`window.Portfolio`):** menos globais, mas a
  ordem das tags continuaria sendo a única declaração de dependência.

## Implementação

| PR | O que fez |
| --- | --- |
| [#9] | Correção do hero cuja publicação expôs o problema de cache |
| [#10] | ES Modules, `translations.js` puro, terminal sob demanda e `stamp-assets` com `--check` |
| [#79] | Stamp com caminhos relativos ao HTML para `projetos/*.html` e servidor local sob `/Portfolio/` |
| [#81] | Entrada `case.js` dos estudos de caso |
| [#90] | Entrada `not-found.js` da 404 |
| [#131] | Hashes da CSP dos scripts inline gravados e verificados pelo mesmo script |
| [#135] | Mais testes unitários (i18n, terminal e verificadores) |

[#9]: https://github.com/Blima-P/Portfolio/pull/9
[#10]: https://github.com/Blima-P/Portfolio/pull/10
[#79]: https://github.com/Blima-P/Portfolio/pull/79
[#81]: https://github.com/Blima-P/Portfolio/pull/81
[#90]: https://github.com/Blima-P/Portfolio/pull/90
[#131]: https://github.com/Blima-P/Portfolio/pull/131
[#135]: https://github.com/Blima-P/Portfolio/pull/135