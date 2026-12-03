// Ponto de entrada (ES Module). Nenhuma variável global: cada funcionalidade expõe init*().

import { initContact } from './contact.js?v=da7beced';
import { initGithub } from './github.js?v=9f121850';
import { initI18n } from './i18n.js?v=c145543f';
import { initParticles } from './particles.js?v=b9d98b59';
import { initTheme } from './theme.js?v=6ca3b99a';
import { initTyping } from './typing.js?v=f1b2c871';
import { initUI } from './ui.js?v=3ce02871';

const particles = initParticles();
initTheme({ onChange: () => particles?.refreshColor() });

initTyping();
initI18n();

initUI();
initContact();
initGithub();

// Terminal (easter egg): o módulo só é baixado na primeira abertura — botão >_ do menu, Ctrl + K
// (como no GitHub) ou Ctrl + ` (tecla morta no ABNT2, por isso o K).
let terminal;
function toggleTerminal(trigger) {
  // A mesma promessa atende pressionamentos rápidos: os toggles ficam na ordem certa.
  terminal ??= import('./terminal.js?v=f18422ce');
  terminal
    .then((module) => module.toggleTerminal(trigger))
    .catch((err) => {
      terminal = undefined; // permite tentar de novo (ex.: rede instável)
      console.warn('Não foi possível abrir o terminal:', err);
    });
}

// Ctrl + K não rouba o atalho de quem digita num campo (exceto no próprio terminal, onde fecha).
function isTextField(el) {
  return Boolean(
    el?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])') &&
    !el.closest('.terminal-dialog'),
  );
}

// O Safari não foca o botão clicado: o gatilho vai explícito, para o foco voltar a ele ao fechar.
document
  .getElementById('terminal-toggle')
  ?.addEventListener('click', (event) => toggleTerminal(event.currentTarget));
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.shiftKey) return;
  const backquote = event.ctrlKey && event.key === '`';
  const k = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
  if (!backquote && !(k && !isTextField(event.target))) return;
  // Segurar a tecla não reabre o terminal, mas também não deixa o navegador levar o atalho (busca na barra).
  event.preventDefault();
  if (!event.repeat) toggleTerminal();
});
