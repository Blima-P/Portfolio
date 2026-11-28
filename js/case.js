// Entrada das páginas de estudo de caso (projetos/*.html): só tema, idioma e header.
// Partículas, repositórios do GitHub, digitação e terminal são exclusivos da home (main.js).

import { initI18n } from './i18n.js?v=2b4a2ea5';
import { initTheme } from './theme.js?v=18ebb15a';
import { initHeader } from './ui.js?v=3ce02871';

initTheme();
initI18n();
initHeader();
