# Registros de decisão de arquitetura (ADRs)

Cada ADR registra uma decisão que molda o código: o **contexto** que a motivou, a **decisão**, as
**consequências** (inclusive as negativas, aceitas de propósito) e as **alternativas** descartadas,
com links para os PRs que a implementaram. As decisões foram tomadas em novembro de 2026, durante a
reformulação do site, e registradas aqui retroativamente.

Uma decisão aceita não é editada para mudar de ideia: uma nova ADR a substitui, e a antiga passa a
"substituída por NNNN".

| ADR | Decisão | Status |
| --- | --- | --- |
| [0001](0001-html-css-js-puro-sem-build.md) | HTML, CSS e JavaScript puro, sem etapa de build | aceita |
| [0002](0002-es-modules-e-cache-busting.md) | ES Modules e cache-busting por hash do conteúdo | aceita |
| [0003](0003-i18n-html-estatico-e-paridade.md) | i18n com HTML estático em português e verificador de paridade | aceita |
| [0004](0004-animacoes-com-proposito.md) | Animações só com propósito, e todas respeitam `prefers-reduced-motion` | aceita |
