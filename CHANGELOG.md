# Changelog

Todas as mudanças relevantes do portfólio ficam registradas aqui. O formato segue o
[Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e a numeração usa uma convenção
inspirada no [Versionamento Semântico](https://semver.org/lang/pt-BR/), adaptada a um site: versão
maior para uma reformulação, menor para seções e recursos novos, correção para ajustes.

As versões 1.0.0 e 2.0.0 foram registradas retroativamente em 30/11/2026 a partir do histórico do
Git e dos PRs; elas não têm tag, e os links apontam para os commits correspondentes.

## [Não lançado]

## [3.0.0] - 2026-12-03

O site passa a ser uma peça de candidatura para vagas de desenvolvedor backend Java júnior, com
governança de repositório, acessibilidade, desempenho e testes como prova. No site publicado
(Lighthouse 13.6, celular): Desempenho, Acessibilidade, Boas práticas e SEO em 100; LCP de 8,1 s
para 1,1 s; peso da home de 1.254 KiB para 198 KiB.

### Adicionado

- Governança do repositório: labels versionadas ([#18]), formulários de issue ([#20]), validação do
  título do PR em Conventional Commits ([#22]), Dependabot ([#24]) e guia de contribuição, política
  de segurança e CODEOWNERS ([#26]).
- Publicação pelo GitHub Actions somente depois das verificações ([#31]).
- Plano v3 publicado e plano v2 arquivado ([#12]).
- SocialTech em destaque nos projetos ([#43]) e nos repositórios do GitHub ([#51]).
- Hero com cargo, disponibilidade e prova com link na primeira dobra ([#59]); faixa "Provas no
  código" no Sobre ([#65]); competências agrupadas com evidências ([#67]).
- E-mail visível com botão Copiar e card do currículo ([#69]); currículo em inglês conforme o idioma
  ([#85]).
- Painel Semanal nos projetos ([#77]).
- Infraestrutura multipágina ([#79]) e estudos de caso da Carteira API ([#81]) e do SocialTech
  ([#83]).
- Página 404 no estilo do terminal ([#90]).
- Terminal como diálogo acessível, com histórico e autocompletar ([#92]), botão visível, atalho
  Ctrl + K e novos comandos ([#94]).
- Troca de tema com View Transitions ([#96]) e página impressa que vira currículo ([#98]).
- Skip link e `main` identificado em todas as páginas ([#102]).
- Imagens responsivas em AVIF/WebP ([#114]).
- Imagens de compartilhamento 1200×630 ([#124]), JSON-LD adicionado aos estudos de caso e ampliado na
  home ([#127]) e `sitemap.xml` com verificação do Search Console ([#129]).
- Testes: visibilidade do conteúdo das seções ([#16]), axe-core em 2 temas e 2 idiomas ([#110]),
  reflow a 320 e 640 px ([#112]), testes unitários de tradução e do terminal ([#135]) e regressão
  visual no CI ([#137]), testes também no Firefox e no WebKit e fluxo do recrutador de ponta a ponta
  ([#158]).
- Resumo do job do CI com Lighthouse, axe, Playwright e testes unitários, e badges no README
  ([#160]).
- Registros de decisão de arquitetura em `docs/adr/`: sem build ([#145]), ES Modules e cache-busting
  ([#146]), i18n ([#147]) e animações ([#148]); este CHANGELOG e versão no `package.json`
  ([#149]); README reescrito com captura, métricas reais e arquitetura ([#151]).

### Alterado

- Cores centralizadas em tokens semânticos ([#33]); paleta "Metrô Noturno" ([#35]), depois "Marinho
  & Ouro" ([#53]) e, por fim, "Ciano Neon" com brilho no hero ([#61]).
- Fontes Inter e JetBrains Mono hospedadas no próprio site ([#37]).
- Header com ações agrupadas, alvos de 44 px e `theme-color` ([#39]); botões acessíveis e foco
  visível ([#45]).
- Títulos de seção iguais aos do menu e rodapé "feito à mão" com a data da última atualização
  ([#75]).
- Scroll-spy com `IntersectionObserver` ([#88]); animações da navegação e dos subtítulos sem
  recalcular layout por quadro e partículas a cerca de 60 desenhos por segundo ([#100]).
- `prefers-reduced-motion` respeitado em CSS e JavaScript ([#106]).
- Folhas de estilo unidas e CSS crítico reduzido ([#116]); partículas iniciadas depois do carregamento
  e desligadas com economia de dados ([#118]); asserções do Lighthouse CI como erro ([#120]).
- Competências, certificações e currículo atualizados ([#122]).
- Template de PR atualizado ([#20]) e labels sem renomeação residual depois da migração ([#29]).
- Publicação restrita a disparos manuais na `main` ([#55]).
- Verificação de links (lychee) aceita 503, por falhas transitórias do GitHub ([#73]).
- Dependências de desenvolvimento atualizadas pelo Dependabot ([#152], [#155], [#156]).

### Removido

- Contadores animados do Sobre ([#63]).
- Filtros de projetos e card do próprio portfólio ([#77]).
- Planos v2 e v3 retirados da árvore do repositório e mantidos localmente ([#57]).
- Foto-fonte (`Profile.jpg.png`) retirada dos arquivos publicados e mantida em `design/` ([#124]).

### Corrigido

- Títulos e subtítulos de seção invisíveis em produção ([#15]).
- Âncoras do menu paravam antes da seção, e havia rolagem horizontal em 320 px ([#44]).
- Card do SocialTech mostrado como concluído, com o site no ar ([#47]).
- Partículas sobre o texto do hero e hierarquia dos botões no celular ([#49]).
- Terminal com projetos e LinkedIn diferentes dos da página ([#71]).
- Menu mobile sem `aria-expanded`, sem fechar com Esc e com links ocultos ainda alcançáveis por Tab
  quando fechado ([#104]).
- Trechos em outro idioma sem `lang` ([#108]).
- Descrições de compartilhamento da home ampliadas para 100 caracteres ou mais ([#133]).
- Foco não voltava ao botão do terminal ao fechá-lo no Safari, onde o clique não foca botões
  ([#154]).

### Segurança

- Content-Security-Policy e Referrer-Policy em todas as páginas ([#131]).
- `rel="noopener noreferrer"` em todo link que abre nova aba ([#108]).

## [2.0.0] - 2026-11-10

Base técnica (M0 a M2 do plano v2): verificações automáticas, integridade do conteúdo e código em
ES Modules.

### Adicionado

- `package.json` só com ferramentas de desenvolvimento, `npm run verify`, workflow de qualidade com
  html-validate, lychee e Lighthouse CI, `.editorconfig` e template de PR ([#5]).
- ESLint, Stylelint, Prettier, verificador de i18n, smoke test com Playwright e cache-busting por hash
  do conteúdo ([#10]).

### Alterado

- HTML estático e metadados em português, idioma detectado pelo navegador e escolha manual salva numa
  chave nova ([#7]).
- Currículo com nome de arquivo estável, frases da digitação revisadas e textos padronizados ([#7]).
- Scripts globais trocados por ES Modules, com dicionários num módulo puro, terminal carregado sob
  demanda e tema aplicado antes da primeira pintura ([#10]).
- Partículas com densidade proporcional à tela e pausadas fora dela ([#10]).
- `.gitattributes` com finais de linha LF e arquivos binários marcados ([#5]).

### Removido

- Código e traduções de depoimentos sem fonte e código morto do formulário de contato ([#7]).
- Preloader, cursor com brilho, botões magnéticos, parallax, fade na navegação por âncoras e ruído
  ([#10]).

### Corrigido

- Ícone do botão do currículo apagado pela troca de idioma, ortografia, intervalos de datas, e-mail do
  terminal e botões sem `type` ([#7]).
- Canvas das partículas capturava o clique direito ([#8]).
- Digitação do hero deslocava o layout ([#9]).

### Segurança

- Dependência `compression` vulnerável corrigida com `overrides` ([#6]).
- Cards do GitHub montados com `textContent`, sem interpolar dados da API em HTML ([#10]).

## [1.0.0] - 2026-10-28

Site original, construído entre março e outubro de 2026 em HTML, CSS e JavaScript sem framework.

### Adicionado

- Página única com hero, Sobre, linha do tempo de experiência, projetos com filtro, habilidades,
  cursos, repositórios via API do GitHub e contato.
- Tema claro e escuro, troca de idioma entre inglês e português com `localStorage`, metadados de SEO
  e favicon.
- Partículas em Canvas, digitação no hero, scroll-spy, menu mobile, animações de entrada, preloader,
  contadores, cursor com brilho, parallax e terminal escondido.
- Contato por cartões de e-mail e redes sociais no lugar do formulário.
- Licença MIT ([#2]).

### Alterado

- Links e metadados corrigidos, projetos de backend em destaque, porcentagens de habilidades trocadas
  por evidências e cursos separados de certificações ([#3]).
- Currículo atualizado ([#4]); link do LinkedIn trocado pela URL personalizada.

[Não lançado]: https://github.com/Blima-P/Portfolio/compare/v3.0.0...main
[3.0.0]: https://github.com/Blima-P/Portfolio/compare/cc6002fd140a70fac20704896a70bb2e7a993b27...v3.0.0
[2.0.0]: https://github.com/Blima-P/Portfolio/compare/efc9821017d539b736cade506a977ef5dc0b4a2d...cc6002fd140a70fac20704896a70bb2e7a993b27
[1.0.0]: https://github.com/Blima-P/Portfolio/tree/efc9821017d539b736cade506a977ef5dc0b4a2d
[#2]: https://github.com/Blima-P/Portfolio/pull/2
[#3]: https://github.com/Blima-P/Portfolio/pull/3
[#4]: https://github.com/Blima-P/Portfolio/pull/4
[#5]: https://github.com/Blima-P/Portfolio/pull/5
[#6]: https://github.com/Blima-P/Portfolio/pull/6
[#7]: https://github.com/Blima-P/Portfolio/pull/7
[#8]: https://github.com/Blima-P/Portfolio/pull/8
[#9]: https://github.com/Blima-P/Portfolio/pull/9
[#10]: https://github.com/Blima-P/Portfolio/pull/10
[#12]: https://github.com/Blima-P/Portfolio/pull/12
[#15]: https://github.com/Blima-P/Portfolio/pull/15
[#16]: https://github.com/Blima-P/Portfolio/pull/16
[#18]: https://github.com/Blima-P/Portfolio/pull/18
[#20]: https://github.com/Blima-P/Portfolio/pull/20
[#22]: https://github.com/Blima-P/Portfolio/pull/22
[#24]: https://github.com/Blima-P/Portfolio/pull/24
[#26]: https://github.com/Blima-P/Portfolio/pull/26
[#29]: https://github.com/Blima-P/Portfolio/pull/29
[#31]: https://github.com/Blima-P/Portfolio/pull/31
[#33]: https://github.com/Blima-P/Portfolio/pull/33
[#35]: https://github.com/Blima-P/Portfolio/pull/35
[#37]: https://github.com/Blima-P/Portfolio/pull/37
[#39]: https://github.com/Blima-P/Portfolio/pull/39
[#43]: https://github.com/Blima-P/Portfolio/pull/43
[#44]: https://github.com/Blima-P/Portfolio/pull/44
[#45]: https://github.com/Blima-P/Portfolio/pull/45
[#47]: https://github.com/Blima-P/Portfolio/pull/47
[#49]: https://github.com/Blima-P/Portfolio/pull/49
[#51]: https://github.com/Blima-P/Portfolio/pull/51
[#53]: https://github.com/Blima-P/Portfolio/pull/53
[#55]: https://github.com/Blima-P/Portfolio/pull/55
[#57]: https://github.com/Blima-P/Portfolio/pull/57
[#59]: https://github.com/Blima-P/Portfolio/pull/59
[#61]: https://github.com/Blima-P/Portfolio/pull/61
[#63]: https://github.com/Blima-P/Portfolio/pull/63
[#65]: https://github.com/Blima-P/Portfolio/pull/65
[#67]: https://github.com/Blima-P/Portfolio/pull/67
[#69]: https://github.com/Blima-P/Portfolio/pull/69
[#71]: https://github.com/Blima-P/Portfolio/pull/71
[#73]: https://github.com/Blima-P/Portfolio/pull/73
[#75]: https://github.com/Blima-P/Portfolio/pull/75
[#77]: https://github.com/Blima-P/Portfolio/pull/77
[#79]: https://github.com/Blima-P/Portfolio/pull/79
[#81]: https://github.com/Blima-P/Portfolio/pull/81
[#83]: https://github.com/Blima-P/Portfolio/pull/83
[#85]: https://github.com/Blima-P/Portfolio/pull/85
[#88]: https://github.com/Blima-P/Portfolio/pull/88
[#90]: https://github.com/Blima-P/Portfolio/pull/90
[#92]: https://github.com/Blima-P/Portfolio/pull/92
[#94]: https://github.com/Blima-P/Portfolio/pull/94
[#96]: https://github.com/Blima-P/Portfolio/pull/96
[#98]: https://github.com/Blima-P/Portfolio/pull/98
[#100]: https://github.com/Blima-P/Portfolio/pull/100
[#102]: https://github.com/Blima-P/Portfolio/pull/102
[#104]: https://github.com/Blima-P/Portfolio/pull/104
[#106]: https://github.com/Blima-P/Portfolio/pull/106
[#108]: https://github.com/Blima-P/Portfolio/pull/108
[#110]: https://github.com/Blima-P/Portfolio/pull/110
[#112]: https://github.com/Blima-P/Portfolio/pull/112
[#114]: https://github.com/Blima-P/Portfolio/pull/114
[#116]: https://github.com/Blima-P/Portfolio/pull/116
[#118]: https://github.com/Blima-P/Portfolio/pull/118
[#120]: https://github.com/Blima-P/Portfolio/pull/120
[#122]: https://github.com/Blima-P/Portfolio/pull/122
[#124]: https://github.com/Blima-P/Portfolio/pull/124
[#127]: https://github.com/Blima-P/Portfolio/pull/127
[#129]: https://github.com/Blima-P/Portfolio/pull/129
[#131]: https://github.com/Blima-P/Portfolio/pull/131
[#133]: https://github.com/Blima-P/Portfolio/pull/133
[#135]: https://github.com/Blima-P/Portfolio/pull/135
[#137]: https://github.com/Blima-P/Portfolio/pull/137
[#145]: https://github.com/Blima-P/Portfolio/pull/145
[#146]: https://github.com/Blima-P/Portfolio/pull/146
[#147]: https://github.com/Blima-P/Portfolio/pull/147
[#148]: https://github.com/Blima-P/Portfolio/pull/148
[#149]: https://github.com/Blima-P/Portfolio/pull/149
[#151]: https://github.com/Blima-P/Portfolio/pull/151
[#152]: https://github.com/Blima-P/Portfolio/pull/152
[#154]: https://github.com/Blima-P/Portfolio/pull/154
[#155]: https://github.com/Blima-P/Portfolio/pull/155
[#156]: https://github.com/Blima-P/Portfolio/pull/156
[#158]: https://github.com/Blima-P/Portfolio/pull/158
[#160]: https://github.com/Blima-P/Portfolio/pull/160
