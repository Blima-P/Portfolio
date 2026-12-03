<div align="center">

# `< Pedro Braga />`

### Desenvolvedor Backend Java · Spring · PostgreSQL · Estagiário de desenvolvimento @ CAESB

[![Demo ao Vivo](https://img.shields.io/badge/▶_Demo_ao_Vivo-38BDF8?style=for-the-badge&labelColor=050A18)](https://blima-p.github.io/Portfolio/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Blima-P)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/pedrobragadelima/)

[![Qualidade](https://github.com/Blima-P/Portfolio/actions/workflows/quality.yml/badge.svg?branch=main)](https://github.com/Blima-P/Portfolio/actions/workflows/quality.yml)
[![Licença MIT](https://img.shields.io/github/license/Blima-P/Portfolio)](LICENSE)

</div>

Portfólio pessoal em **HTML, CSS e JavaScript puro**, sem framework e sem etapa de build, publicado
no GitHub Pages: <https://blima-p.github.io/Portfolio/>. Além do conteúdo, o repositório serve de
prova de como trabalho: cada mudança passa por issue, PR e um CI com lint, validação de
HTML, testes de acessibilidade, testes ponta a ponta, regressão visual e orçamento de desempenho.

| Tema escuro | Tema claro |
| :---: | :---: |
| ![Home do portfólio no tema escuro, a 1440 px](.github/readme/home-escuro.png) | ![Home do portfólio no tema claro, a 1440 px](.github/readme/home-claro.png) |

<sub>Capturas de 30/11/2026, a 1440 × 900 px, com movimento reduzido.</sub>

## 📊 Métricas

| O quê | Resultado | Como foi medido |
| --- | --- | --- |
| Lighthouse (celular) | **100** em Desempenho, Acessibilidade, Boas práticas e SEO | Lighthouse 13.6, perfil mobile padrão, home publicada; mediana de 3 rodadas em 03/12/2026 |
| Carregamento da home | LCP 1,1 s · TBT 4 ms · CLS 0,002 · 198 KiB transferidos | Mesmas 3 rodadas (mediana); no desktop, LCP 0,27 s e 185 KiB |
| Antes da reformulação | Desempenho 74 · Acessibilidade 95 · LCP 8,1 s · 1.254 KiB | Lighthouse mobile no site publicado, 17/11/2026 (antes da reformulação v3) |
| Acessibilidade automática | 0 violações do axe-core (WCAG 2.2 A/AA) | 4 páginas × 2 temas × 2 idiomas, mais menu do celular e terminal abertos, a cada PR |
| Testes | 67 unitários · 440 casos Playwright · 24 capturas de regressão visual | `node --test`; smoke, axe e fluxo do recrutador (e2e) em Chromium (desktop e celular), Firefox e WebKit (no CI da `main` em 03/12: 405 aprovados e 35 pulados, específicos de um motor ou projeto); 4 páginas × 3 larguras × 2 temas |

No CI, o Lighthouse CI reprova o PR se as asserções de `lighthouserc.json` (mediana de 3 rodadas)
falharem.

## ✨ Funcionalidades

| | Funcionalidade | Detalhes |
|:---:|---|---|
| 🎨 | **Tema claro / escuro** | Escolha salva no `localStorage`; nos navegadores com View Transitions, o tema novo é revelado em círculo a partir do botão; sem elas ou com movimento reduzido, a troca é instantânea |
| 🌐 | **Bilíngue (PT-BR / EN)** | HTML estático em português; inglês pela detecção do navegador ou pelo botão, com a escolha salva |
| ⌨️ | **Linha de terminal** | Comandos digitados no hero, decorativos (`aria-hidden`) e parados com movimento reduzido |
| 🔮 | **Partículas** | Canvas com linhas de conexão, densidade proporcional à tela, pausa fora da tela e quadro parado com movimento reduzido |
| 📜 | **Navegação** | Scroll-spy com `IntersectionObserver`, menu do celular acessível (Esc, foco devolvido) e skip link |
| 🗂️ | **Projetos** | 5 cards com link para o código (e para o site no ar, quando existe); estudos de caso da Carteira API e do SocialTech em páginas próprias |
| 📊 | **Competências com evidências** | Agrupadas por área, com nível honesto e link para a prova, sem porcentagens |
| 🏅 | **Certificações e cursos** | Certificação com link de verificação e formação complementar separadas |
| 🐙 | **Repositórios do GitHub** | Cinco repositórios selecionados, com dados da API do GitHub e aviso se ela falhar |
| ✉️ | **Contato** | E-mail visível com botão "Copiar" (com alternativa e anúncio para leitor de tela) e cards para GitHub, LinkedIn, currículo (PT ou EN, conforme o idioma) e Lattes |
| 💻 | **Terminal** | Botão `>_` no menu, Ctrl + \` ou Ctrl + K (alternativa para o ABNT2, onde o acento grave é tecla morta); diálogo acessível com histórico (↑/↓) e Tab que completa comandos. Comandos `open <projeto>`, `cv`, `email`, `theme`, `lang`, `whoami`; carregado só quando aberto |
| 🖨️ | **Versão impressa** | Imprimir ou salvar como PDF (A4) gera um currículo de até 2 folhas, com as URLs dos projetos e contatos (folhas contadas no teste em Chromium) |
| 🚫 | **Página 404** | No estilo do terminal, mostrando o caminho pedido |

## 🏗️ Arquitetura

Cada página tem um único módulo de entrada; o resto são ES Modules nativos, sem variáveis globais.
As referências locais a CSS e JS levam `?v=<hash>` do conteúdo do arquivo e, nos módulos, também das
dependências (`npm run stamp`).

```mermaid
flowchart LR
  subgraph Entradas
    main[main.js<br/>home]
    case[case.js<br/>estudos de caso]
    nf[not-found.js<br/>404]
  end
  nf --> case
  case --> i18n & theme & ui
  main --> i18n & theme & ui & typing[typing.js] & particles[particles.js] & contact[contact.js] & github[github.js]
  main -. "import() na 1ª abertura" .-> terminal[terminal.js]
  terminal --> contact & i18n & theme
  contact --> i18n
  github --> i18n
  theme --> i18n
  i18n[i18n.js] --> translations[translations.js<br/>dados puros]
  github -. fetch .-> api[(API do GitHub)]
```

`translations.js` não toca em `window` nem no DOM: o mesmo módulo é usado pelo navegador e pelo
verificador de i18n (`scripts/check-i18n.mjs`), que roda em Node.

### Decisões de arquitetura

As decisões que moldam o código estão registradas em [`docs/adr/`](docs/adr/README.md), com contexto,
consequências e links para os PRs:

- [0001 — HTML, CSS e JavaScript puro, sem etapa de build](docs/adr/0001-html-css-js-puro-sem-build.md)
- [0002 — ES Modules e cache-busting por hash do conteúdo](docs/adr/0002-es-modules-e-cache-busting.md)
- [0003 — i18n com HTML estático em português e verificador de paridade](docs/adr/0003-i18n-html-estatico-e-paridade.md)
- [0004 — Animações só com propósito, e todas respeitam `prefers-reduced-motion`](docs/adr/0004-animacoes-com-proposito.md)

A história das versões está no [CHANGELOG](CHANGELOG.md).
## 📁 Estrutura do projeto

```
Portfolio/
├── index.html                  # Página principal (home)
├── 404.html                    # Página não encontrada no estilo do terminal (<base href="/Portfolio/">)
├── projetos/
│   ├── carteira-api.html       # Estudo de caso da Carteira API (decisões, diagrama, provas)
│   └── socialtech.html         # Estudo de caso do SocialTech (papel, decisões, fluxo de entrega)
├── css/
│   ├── styles.css              # Estilos principais, layout, componentes, animações, responsivo
│   ├── case.css                # Estilos dos estudos de caso (projetos/*.html)
│   └── not-found.css           # Estilos da 404.html
├── js/                         # ES Modules, sem variáveis globais
│   ├── main.js                 # Ponto de entrada da home: inicializa os módulos
│   ├── case.js                 # Ponto de entrada dos estudos de caso: tema, idioma e header
│   ├── not-found.js            # Ponto de entrada da 404: case.js + caminho pedido no terminal
│   ├── translations.js         # Textos PT-BR / EN (dados puros)
│   ├── i18n.js                 # Detecção, troca e persistência do idioma
│   ├── typing.js               # Linha de terminal decorativa do hero (comandos digitados)
│   ├── theme.js                # Tema claro/escuro: persistência e troca com View Transitions
│   ├── particles.js            # Sistema de partículas em Canvas
│   ├── ui.js                   # Header, menu mobile, scroll-spy e revelação
│   ├── contact.js              # Copiar e-mail (Clipboard API + fallback, aria-live)
│   ├── github.js               # API do GitHub — busca e renderiza repositórios
│   └── terminal.js             # Terminal (botão >_, Ctrl + K), carregado sob demanda
├── scripts/
│   ├── pages.mjs               # Lista única das páginas (index.html, projetos/*.html, 404.html)
│   ├── check-i18n.mjs          # Paridade e uso das chaves; textos e metadados de cada página
│   ├── check-social.mjs        # Prévia de compartilhamento: og:image 1200×630, descrição ≥ 100 caracteres e metatags coerentes
│   ├── build-images.mjs        # Foto do Sobre em AVIF/WebP responsivos (npm run images)
│   ├── build-og.mjs            # Imagens de compartilhamento da home e dos estudos de caso (npm run og)
│   ├── stamp-assets.mjs        # Cache-busting (?v=<hash>) e hashes da CSP dos scripts inline
│   ├── html.mjs                # Leitura mínima de HTML: comentários, <script>, <meta> e atributos
│   ├── pack-site.mjs           # Monta _site/ (só o que vai ao ar), gera o sitemap e confere referências
│   ├── job-summary.mjs         # Resumo do job no Actions: testes, axe e Lighthouse
│   └── serve-site.mjs          # Servidor local sob /Portfolio/, igual ao GitHub Pages
├── docs/adr/                   # Registros de decisão de arquitetura
├── CHANGELOG.md                # Histórico de versões
├── design/
│   └── profile.jpg             # Original da foto (não é publicado; fonte do images e do og)
├── tests/
│   ├── e2e.spec.mjs            # Fluxo do recrutador de ponta a ponta (Chromium, Firefox, WebKit)
│   ├── smoke.spec.mjs          # Smoke test (Playwright: Chromium desktop/mobile, Firefox, WebKit)
│   ├── a11y.spec.mjs           # axe-core em todas as páginas, 2 temas e 2 idiomas; reflow
│   ├── visual.spec.mjs         # Regressão visual (só em Linux; vale a do CI; referências em visual.spec.mjs-snapshots/)
│   ├── fixtures/               # Resposta congelada da API do GitHub para as capturas
│   └── unit/                   # Testes dos scripts e dos módulos (node --test)
└── assets/
    ├── favicon.svg             # Favicon do site
    ├── fonts/                  # Inter e JetBrains Mono (woff2, latin, OFL)
    ├── img/                    # Foto do Sobre (gerada) e imagens de compartilhamento 1200×630
    └── cv/                     # Currículo em PDF (PT e EN, conforme o idioma do site)
```

## 🚀 Como rodar

Requer Node.js 22.22.0 ou superior.

```bash
git clone https://github.com/Blima-P/Portfolio.git
cd Portfolio
npm ci
npm run serve    # http://localhost:3000/Portfolio/ (os ES Modules não carregam via file://)
```

O `npm run serve` imita o GitHub Pages: o site fica sob `/Portfolio/` e só os arquivos publicados
são servidos, então um caminho absoluto (`/css/…`) ou um arquivo fora do artefato dá 404 já na
máquina local. Páginas novas em `projetos/` entram sozinhas nas verificações que usam a lista de páginas
(`scripts/pages.mjs`; o Lighthouse CI mede só a home) e declaram `<html data-page="id">`, com título e descrição traduzidos nas
chaves `page.<id>.title` e `page.<id>.description`.

### Publicação

Não há etapa de build: CSS e JavaScript vão ao ar como estão no repositório. O deploy é feito pelo
GitHub Actions **sob demanda**: o push na `main` só roda as verificações; a publicação acontece
quando o workflow é disparado à mão, e **somente depois** de todas as verificações passarem, com um
artefato que contém apenas os arquivos públicos (`npm run pack:site`). Nesse passo, o ano e o
"atualizado em" do rodapé recebem a data do commit publicado, e o `sitemap.xml` é gerado com a URL
canônica de cada página indexável (as com `noindex`, como a 404, ficam de fora).

```bash
gh workflow run quality.yml --ref main   # verifica e publica o estado atual da main
```

### Verificações de qualidade

```bash
npm ci
npx playwright install chromium firefox webkit   # uma vez, para os testes

npm run verify    # lint, formatação, HTML, i18n, prévia social, versões dos assets, testes e smoke test
npm run format    # formata com Prettier e atualiza o ?v=<hash> dos assets
```

Ao editar qualquer CSS ou JS, rode `npm run stamp` (ou `npm run format`) antes do commit: o CI
falha se o `?v=<hash>` estiver desatualizado, o que evita misturar HTML novo com CSS/JS antigos do
cache do navegador após um deploy. O mesmo comando grava no `script-src` da Content-Security-Policy
(meta no `<head>` de cada página) o hash SHA-256 de cada script inline executável; editar o script sem rodá-lo
reprova no CI, em vez de o navegador bloquear o script em silêncio.

### Regressão visual

O job `visual` do CI fotografa cada página em 390, 820 e 1440 px, nos temas escuro e claro, e
compara com as referências em `tests/visual.spec.mjs-snapshots/` (`tests/visual.spec.mjs`). As
referências valem para um ambiente só: a imagem oficial do Playwright fixada por digest no
`quality.yml`, porque fontes e antialiasing de outro sistema mudam pixels sem mudar o site. Fora
do Linux, `npm run test:visual` pula os testes; num Linux fora dessa imagem eles rodam, mas podem
divergir, e o resultado que vale é o do CI.

Quando o visual mudar de propósito:

1. Faça push da branch e rode o workflow **Quality** manualmente nela, com `update-snapshots`
   marcado (Actions → Qualidade → Run workflow, ou
   `gh workflow run quality.yml --ref <branch> -f update-snapshots=true`).
2. Baixe o artefato `visual-baselines` (`gh run download <run> -n visual-baselines -D
tests/visual.spec.mjs-snapshots`), **confira cada imagem** e commite as que mudaram.

Se o job reprovar, o artefato `visual-diff` traz o que o Playwright gravou em `test-results/`:
numa diferença de pixels, a imagem esperada, a atual e o diff de cada página (falhas de outro tipo,
como página que não carregou, trazem só o trace).
Ao atualizar o `@playwright/test`, atualize também a tag e o digest da imagem no `quality.yml` e gere
as referências de novo (um teste de unidade confere que as versões batem).

## 🤝 Contribuição

O fluxo está no [CONTRIBUTING.md](CONTRIBUTING.md): issue pelos formulários, branch por fatia, commits
em Conventional Commits, PR pelo template, CI verde (`quality`, `visual` e `pr-title`) e merge
squash. Vulnerabilidades: veja a [política de segurança](SECURITY.md).

## 🎯 Seções

| Seção | Descrição |
|---|---|
| **Hero** | Selo de disponibilidade, nome, cargo, proposta de valor, prova com link (SocialTech), linha de terminal, partículas de fundo, botões de ação |
| **Sobre** | Foto, bio, dados de localização/graduação/disponibilidade e faixa "Provas no código" |
| **Experiência** | Linha do tempo da jornada profissional |
| **Projetos** | SocialTech em destaque (projeto concluído e no ar: papel, números com link para a prova e estudo de caso), Carteira API (com estudo de caso em página própria), ERP Acadêmico, Campo-minado e Painel Semanal (PWA offline), com contexto e participação |
| **Competências** | Agrupadas por área (Backend, Front-end, Dados, DevOps), com nível honesto e link para a evidência |
| **Certificações e cursos** | Certificação com link de verificação e formação complementar |
| **GitHub** | Cards dos cinco repositórios selecionados (SocialTech primeiro), com dados atualizados via API do GitHub |
| **Contato** | E-mail copiável, GitHub, LinkedIn, currículo (PDF) e Lattes |
| **Rodapé** | Autoria, "feito à mão, sem frameworks", link do código-fonte e data da última atualização |

## 📬 Contato

<div align="center">

[![Email](https://img.shields.io/badge/Email-pbl0812@gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:pbl0812@gmail.com)
[![GitHub](https://img.shields.io/badge/@Blima--P-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Blima-P)
[![LinkedIn](https://img.shields.io/badge/Pedro_Braga_de_Lima-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/pedrobragadelima/)
[![Lattes](https://img.shields.io/badge/Currículo_Lattes-005A9C?style=for-the-badge)](https://lattes.cnpq.br/7355607472728751)

</div>

---

<div align="center">
  <sub>Feito por <strong>Pedro Braga</strong> — HTML, CSS e JavaScript puro, sem frameworks. Licença <a href="LICENSE">MIT</a>.</sub>
</div>