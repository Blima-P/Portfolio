# 0004 — Animações só com propósito, e todas respeitam `prefers-reduced-motion`

- **Status:** aceita
- **Data da decisão:** 10/11/2026 (M2, [#10]); ampliada até 25/11/2026; registrada retroativamente
  em 30/11/2026
- **Decisor:** Pedro Braga de Lima
- **Relacionada:** [ADR 0001](0001-html-css-js-puro-sem-build.md) (sem bibliotecas no que vai ao ar)

## Contexto

Até outubro de 2026 o site acumulava efeitos: preloader com espera artificial de 1.200 ms depois do
`load`, cursor com brilho, botões "magnéticos", parallax, fade na navegação por âncoras, ruído sobre
a tela, contadores animados, partículas no hero e revelação dos títulos na rolagem. Na medição
interna de 17/11/2026, o site publicado tinha LCP mobile de 8,1 s e Lighthouse de desempenho 74.

O pior caso veio de uma animação de entrada: o título começava com `clip-path: inset(0 100% 0 0)`.
O recorte zerava a área de interseção, o `IntersectionObserver` nunca disparava e **nenhum título de
seção aparecia** em produção (achado R01). O [#15] passou a observar a seção, e não o título. Mais
tarde, no trace de rolagem, a animação de `width` do sublinhado do menu e a de `letter-spacing` do
subtítulo responderam por 82% dos layouts ([#100]).

## Decisão

1. **Cada efeito precisa de um propósito** (identidade, estado ou retorno de uma ação). Saíram o
   preloader, o cursor, os botões magnéticos, o parallax, o fade das âncoras e o ruído ([#10]);
   depois, os contadores ([#63]).
2. **Conteúdo não depende de animação para aparecer.** A seção recebe uma classe que torna títulos e
   subtítulos visíveis mesmo sem animação ([#15]); o [#16] testa a visibilidade de títulos e
   subtítulos ao rolar e do título ao navegar pelo menu.
3. **O que ficou é contido:**
   - partículas: de 15 a 35 conforme a área, pausadas fora da tela ([#10]), com máscara atrás do texto
     ([#49]), passo por tempo em vez de por quadro, cerca de 60 desenhos por segundo ([#100]),
     iniciadas depois do `load` e desligadas com economia de dados quando o navegador expõe essa
     preferência ([#118]);
   - a linha de terminal do hero é decorativa e oculta de leitores de tela (`aria-hidden`, [#59]);
   - a troca de tema usa View Transitions quando o navegador oferece, e é instantânea sem ela ([#96]).
4. **Preferir propriedades que não alterem layout** (`transform`, `opacity`). O [#100] trocou `width`
   por `transform` no sublinhado e tirou a animação de `letter-spacing`. Ainda há exceções pontuais: o
   header transiciona `padding` e a borda ao cruzar o limiar de 50 px de rolagem, sem acompanhar a
   rolagem quadro a quadro, e o menu mobile transiciona `right` ao abrir e fechar.
5. **`prefers-reduced-motion: reduce` vale em CSS e JavaScript** ([#106]): o visitante recebe o mesmo
   conteúdo, sem efeitos animados de entrada, digitação, partículas e troca de tema. Uma regra global
   zera duração e atraso de animações e transições e desliga a rolagem suave; as partículas viram um
   quadro parado; a digitação mostra o comando inteiro. A barra de progresso continua acompanhando a
   rolagem. Partículas e digitação reagem na hora se a preferência mudar.

## Consequências

**Positivas**

- O [#49] removeu o fade inicial dos textos do hero; nas medições locais, a descrição passou a ser o
  elemento de LCP. Com o restante do M10, as medições internas no site publicado chegaram a
  Lighthouse mobile 100 e LCP mediano de 0,94 s (3 medições em 25/11/2026).
- Quem pede menos movimento recebe a mesma página, completa e sem efeitos.
- Os testes cobrem visibilidade, movimento reduzido (CSS e JS), máscara e ritmo das partículas. A
  regressão visual emula movimento reduzido e remove o canvas antes das capturas ([#137]).

**Negativas (aceitas)**

- O site ficou menos "chamativo" do que a versão de outubro; a identidade passa a vir da paleta, da
  tipografia e do terminal.
- Todo efeito novo precisa de versão com movimento reduzido e de teste, o que encarece enfeites.

## Alternativas (avaliadas retrospectivamente)

- **Remover todo o movimento:** eliminaria o efeito das partículas e da digitação, que formam a
  identidade do hero e que o Pedro decidiu manter na forma enxuta.
- **Manter os efeitos por padrão e só desligá-los com `prefers-reduced-motion`:** preservaria a espera
  artificial e o risco do R01 para quem não ativa a preferência.
- **Biblioteca de animação (ex.: GSAP):** mais recursos, mas uma dependência no que vai ao ar
  (ADR 0001) para efeitos que CSS e Canvas já resolvem.

## Implementação

| PR | O que fez |
| --- | --- |
| [#10] | Auditoria de efeitos: removidos preloader, cursor, magnéticos, parallax, fade e ruído |
| [#15] | Revelação observando a seção; títulos voltam a aparecer |
| [#16] | Testes de visibilidade de títulos e subtítulos |
| [#49] | Máscara das partículas atrás do texto; textos do hero sem fade inicial |
| [#59] | Linha de terminal decorativa e oculta de leitores de tela |
| [#63] | Contadores animados removidos |
| [#96] | Troca de tema com View Transitions e alternativa instantânea |
| [#100] | Sublinhado e subtítulo sem layout por quadro; partículas por tempo |
| [#106] | `prefers-reduced-motion` em CSS e JavaScript |
| [#118] | Partículas depois do `load` e desligadas com economia de dados |
| [#137] | Regressão visual com movimento reduzido e sem o canvas |

[#10]: https://github.com/Blima-P/Portfolio/pull/10
[#15]: https://github.com/Blima-P/Portfolio/pull/15
[#16]: https://github.com/Blima-P/Portfolio/pull/16
[#49]: https://github.com/Blima-P/Portfolio/pull/49
[#59]: https://github.com/Blima-P/Portfolio/pull/59
[#63]: https://github.com/Blima-P/Portfolio/pull/63
[#96]: https://github.com/Blima-P/Portfolio/pull/96
[#100]: https://github.com/Blima-P/Portfolio/pull/100
[#106]: https://github.com/Blima-P/Portfolio/pull/106
[#118]: https://github.com/Blima-P/Portfolio/pull/118
[#137]: https://github.com/Blima-P/Portfolio/pull/137