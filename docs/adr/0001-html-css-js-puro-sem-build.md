# 0001 — HTML, CSS e JavaScript puro, sem etapa de build

- **Status:** aceita
- **Data da decisão:** 10/11/2026 (M0, [#5]); registrada retroativamente em 30/11/2026
- **Decisor:** Pedro Braga de Lima

## Contexto

O site nasceu em março de 2026 em HTML, CSS e JavaScript sem framework. Em outubro era uma página
com 13 scripts clássicos (variáveis globais, sem `defer`), publicada pelo GitHub Pages direto da
raiz da `main`. No M0, o primeiro passo da reformulação, ficou decidido **manter a stack** e
investir em qualidade em vez de reescrever o site.

As restrições que sustentam a decisão:

- **Conteúdo quase todo estático.** Hoje são uma página principal, dois estudos de caso e uma 404. A
  única fonte de dados remota é a API do GitHub, consultada pela home para listar repositórios.
- **Hospedagem sem servidor:** GitHub Pages, que só entrega arquivos.
- **Público que lê o código:** o site é uma peça de candidatura. Um recrutador técnico que abre o
  DevTools ou o repositório deve encontrar o código que foi escrito, legível e sem camadas geradas.
- **Um mantenedor só:** cada ferramenta a mais é uma dependência a atualizar.

## Decisão

1. **CSS e JavaScript vão ao ar como foram escritos.** O deploy não transpila, empacota nem minifica;
   o navegador recebe os arquivos de `css/` e `js/` do repositório.
2. **npm só para ferramentas.** O `package.json` é `private` e tem apenas `devDependencies`: lint,
   formatação, validação, testes, servidor local, empacotamento e geração de imagens. Nenhuma
   dependência do npm é entregue ao navegador.
3. **Scripts próprios e pequenos em vez de build:**
   - `stamp-assets` grava `?v=<hash>` e os hashes da CSP nos próprios arquivos versionados, e o CI
     reprova se estiverem desatualizados ([ADR 0002](0002-es-modules-e-cache-busting.md));
   - `pack-site` copia os arquivos públicos para `_site/`, atualiza as datas dos rodapés que têm
     marcadores, gera o `sitemap.xml` e reprova referências locais quebradas em `href`, `src` e
     `srcset` do HTML e em imports relativos do JavaScript ([#31], [#75], [#129]);
   - `build-images` e `build-og` geram imagens que ficam versionadas no repositório ([#114], [#124]).
4. **Fontes, CSS e JavaScript servidos pelo próprio site** ([#37]). A CSP tem `default-src 'self'`
   e a única origem externa autorizada (em `connect-src`) é `https://api.github.com` ([#131]).

## Consequências

**Positivas**

- O CSS e o JavaScript publicados podem ser lidos diretamente no DevTools, sem source maps; só as
  datas do rodapé e o sitemap diferem do repositório.
- O site não carrega runtime de framework. Nas medições internas do M10 (Lighthouse mobile, 3 vezes
  no site publicado em 25/11/2026), a home teve 100 nas quatro categorias e 195 KB transferidos.
- O que vai ao ar não depende de nenhum pacote do npm; o Dependabot atualiza só ferramentas.

**Negativas (aceitas)**

- Sem bundle, cada módulo carregado tem sua própria URL e requisição. O terminal só é baixado na
  primeira abertura e a home tem uma folha de estilo única ([#116]).
- Cache-busting e hashes da CSP exigem um script próprio e disciplina: editar CSS/JS sem rodar
  `npm run stamp` reprova no CI.
- Header, rodapé e metadados se repetem em cada HTML. Mitigado com a lista única de páginas
  (`scripts/pages.mjs`) e verificadores que percorrem todas elas ([#79]).
- Sem minificação, os arquivos são maiores do que poderiam.

## Alternativas (avaliadas retrospectivamente)

- **Gerador de site estático (ex.: Astro, usado no SocialTech):** componentes e i18n por rota, mas
  traz etapa de build e mais dependências no caminho do deploy, e perde o "feito à mão, sem
  frameworks" que o rodapé anuncia. Para quatro páginas, o custo supera o ganho.
- **SPA (React, Vue) com Vite:** renderizar no navegador um conteúdo estático pode atrasar a exibição
  do conteúdo principal e deixa a indexação dependente da execução de JavaScript; o código entregue
  deixa de ser o código escrito.
- **Manter os scripts clássicos globais:** sem build, mas sem isolamento nem ordem explícita de
  dependências. Substituídos por ES Modules no M2
  ([ADR 0002](0002-es-modules-e-cache-busting.md)).

## Implementação

| PR | O que fez |
| --- | --- |
| [#5] | `package.json` só com `devDependencies`, `npm run verify` e o workflow de qualidade |
| [#10] | ES Modules, lint e auditoria de efeitos, sem introduzir build |
| [#31] | `pack-site` e deploy pelo GitHub Actions somente depois das verificações |
| [#37] | Inter e JetBrains Mono hospedadas no próprio site |
| [#79] | Infraestrutura multipágina: lista única de páginas e verificadores para todas elas |
| [#81], [#83] | Estudos de caso da Carteira API e do SocialTech, como HTML estático |
| [#116] | CSS unido numa folha só, sem ferramenta de concatenação |

[#5]: https://github.com/Blima-P/Portfolio/pull/5
[#10]: https://github.com/Blima-P/Portfolio/pull/10
[#31]: https://github.com/Blima-P/Portfolio/pull/31
[#37]: https://github.com/Blima-P/Portfolio/pull/37
[#75]: https://github.com/Blima-P/Portfolio/pull/75
[#79]: https://github.com/Blima-P/Portfolio/pull/79
[#81]: https://github.com/Blima-P/Portfolio/pull/81
[#83]: https://github.com/Blima-P/Portfolio/pull/83
[#114]: https://github.com/Blima-P/Portfolio/pull/114
[#116]: https://github.com/Blima-P/Portfolio/pull/116
[#124]: https://github.com/Blima-P/Portfolio/pull/124
[#129]: https://github.com/Blima-P/Portfolio/pull/129
[#131]: https://github.com/Blima-P/Portfolio/pull/131
