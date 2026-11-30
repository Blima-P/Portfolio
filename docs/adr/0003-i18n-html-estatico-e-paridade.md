# 0003 — i18n com HTML estático em português e verificador de paridade

- **Status:** aceita
- **Data da decisão:** 10/11/2026 (M1 e M2, [#7] e [#10]); registrada retroativamente em 30/11/2026
- **Decisor:** Pedro Braga de Lima
- **Relacionadas:** [ADR 0001](0001-html-css-js-puro-sem-build.md) e
  [ADR 0002](0002-es-modules-e-cache-busting.md)

## Contexto

O site é bilíngue (português e inglês) desde março de 2026. Na v1 (outubro), os textos tinham **duas
fontes**: o HTML estático em inglês e um dicionário em JavaScript com os dois idiomas, que já
divergiam. Três problemas vinham daí:

- **Rastreadores que não executam JavaScript** e quem navega sem ele viam o inglês do HTML, embora o
  público principal (e o idioma padrão desejado) seja o português.
- O i18n usava `innerHTML` ao traduzir o conteúdo, o que substituía filhos como o ícone SVG do link
  do currículo e abria espaço para injeção se um texto tivesse marcação.
- O padrão era o inglês: sem escolha salva, o script assumia e gravava `lang = en` no
  `localStorage` na inicialização, sem o visitante ter escolhido nada (uma escolha por português já
  salva não era sobrescrita).

## Decisão

1. **O HTML estático é a versão em português**, e o verificador confere que os textos e atributos
   marcados batem com o dicionário `pt-br`. Título, descrição, Open Graph e JSON-LD também ficam em
   português ([#7]).
2. **Dicionários num módulo só:** `js/translations.js`, módulo puro com os dois idiomas (ADR 0002).
   Elementos traduzíveis têm `data-i18n="chave"`; atributos usam `data-i18n-attr` (ex.: `aria-label`
   e o `href` do currículo, que troca de PDF com o idioma, [#85]).
3. **`textContent` por padrão.** Ele substitui os filhos do elemento; por isso, onde há ícone, o
   rótulo traduzível fica num filho separado e o ícone é preservado. `innerHTML` só para chaves
   listadas em `HTML_KEYS`, hoje vazia ([#75]); o verificador não sanitiza nada, apenas reprova
   tradução com `<` ou `&` fora dessa lista.
4. **Detecção:** escolha salva → idioma do navegador (`pt*` → português, demais → inglês) →
   português. Só a troca manual é salva, na chave nova `portfolio-lang` ([#7]).
5. **Metadados por página:** `<html data-page="id">` e as chaves `page.<id>.title` e
   `page.<id>.description`. `canonical` e `og:*` **não** mudam com o idioma: a URL é a mesma e os
   rastreadores leem o HTML estático ([#79]).
6. **Verificador sem navegador** (`scripts/check-i18n.mjs`, no `npm run verify`), em todas as páginas
   de `scripts/pages.mjs`: paridade de chaves entre os idiomas, toda chave usada no HTML existe, textos
   e atributos marcados iguais ao `pt-br`, título e descrição de cada página, `canonical` e `og:url`
   da própria página (exceto na 404) e ausência de marcação fora de `HTML_KEYS` ([#10], [#79]).

## Consequências

**Positivas**

- O conteúdo principal fica disponível em português sem executar JavaScript; a lista de repositórios
  do GitHub e a exibição do caminho pedido na 404 dependem dele.
- Divergência entre HTML e dicionário, chave esquecida em um idioma ou tradução com marcação
  reprovam no CI, antes do merge.
- Traduzir não interpreta marcação: o texto entra como texto, e os ícones ficam fora do rótulo.
- A lógica de idioma (`pickLanguage`, `lookup`, `translate`) é pura e tem testes unitários ([#135]).

**Negativas (aceitas)**

- Um texto em português continua duplicado (HTML e `pt-br`); o verificador garante que batem.
- A versão em inglês não tem URL própria: não é indexada separadamente nem tem `hreflang`.
- O dicionário inteiro vai para toda página. Com os estudos de caso, `translations.js` passou de
  18.314 bytes para 35.681 ([#81]) e 51.915 ([#83]): cerca de 34 KB a mais, sem compressão, também
  para a home.
- Para um visitante com navegador em inglês pode haver exibição breve em português antes de o módulo
  trocar o idioma. A escolha salva prevalece sobre o navegador.

## Alternativas (avaliadas retrospectivamente)

- **Uma pasta por idioma (`/en/…`):** URL e indexação próprias, mas cada página duplicada e mantida
  à mão, sem build (ADR 0001).
- **Textos só no JavaScript (HTML vazio):** rastreadores que não executam JavaScript e visitantes sem
  ele não veriam conteúdo.
- **Manter o HTML em inglês:** contraria o público e o idioma padrão, e era a origem da divergência.
- **Biblioteca de i18n (ex.: i18next):** pluralização e formatação que o site não usa, ao custo de
  uma dependência no que vai ao ar.

## Implementação

| PR | O que fez |
| --- | --- |
| [#7] | HTML e metadados em português, detecção pelo navegador e chave `portfolio-lang` |
| [#10] | `translations.js` puro, `textContent` com lista de exceções e `check-i18n` no `verify` |
| [#75] | Títulos sem marcação: `HTML_KEYS` vazia |
| [#79] | Metadados por página e verificador estendido a `projetos/*.html` |
| [#85] | `href` do currículo traduzido por atributo |
| [#135] | Testes unitários da detecção e da busca de chaves |

[#7]: https://github.com/Blima-P/Portfolio/pull/7
[#10]: https://github.com/Blima-P/Portfolio/pull/10
[#75]: https://github.com/Blima-P/Portfolio/pull/75
[#79]: https://github.com/Blima-P/Portfolio/pull/79
[#81]: https://github.com/Blima-P/Portfolio/pull/81
[#83]: https://github.com/Blima-P/Portfolio/pull/83
[#85]: https://github.com/Blima-P/Portfolio/pull/85
[#135]: https://github.com/Blima-P/Portfolio/pull/135