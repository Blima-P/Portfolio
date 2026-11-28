// Alternador de idioma (PT-BR padrão / EN).

import { HTML_KEYS, translations } from './translations.js?v=b0b55941';

const DEFAULT_LANG = 'pt-br';
// Chave nova: a versão anterior salvava 'lang' = 'en' em toda visita, sem escolha do usuário.
const LANG_KEY = 'portfolio-lang';
const htmlKeys = new Set(HTML_KEYS);

let currentLang = DEFAULT_LANG;
let notifyChange = () => {};

function readSavedLanguage() {
  try {
    return localStorage.getItem(LANG_KEY);
  } catch {
    return null;
  }
}

function saveLanguage(lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Armazenamento indisponível (ex.: modo privado): a escolha vale só para esta visita.
  }
}

/**
 * Precedência: escolha salva (se for um idioma do dicionário) → idioma do navegador (pt* → PT-BR,
 * demais → EN) → PT-BR. Pura: `readPreferred` só é chamada se a escolha salva não valer.
 */
export function pickLanguage(saved, readPreferred, dicts = translations) {
  if (saved && Object.hasOwn(dicts, saved)) return saved;
  const preferred = readPreferred();
  if (!preferred) return DEFAULT_LANG;
  return preferred.toLowerCase().startsWith('pt') ? 'pt-br' : 'en';
}

function detectLanguage() {
  return pickLanguage(readSavedLanguage(), () => navigator.languages?.[0] || navigator.language || '');
}

export function getLanguage() {
  return currentLang;
}

// Só chaves próprias do dicionário (evita herdar "constructor", "toString"...).
export function lookup(lang, key, dicts = translations) {
  if (!Object.hasOwn(dicts, lang)) return undefined;
  const dict = dicts[lang];
  return Object.hasOwn(dict, key) ? dict[key] : undefined;
}

/** Texto de `key` em `lang`, com o pt-br como reserva e '' se a chave não existir. */
export function translate(lang, key, dicts = translations) {
  return lookup(lang, key, dicts) ?? lookup(DEFAULT_LANG, key, dicts) ?? '';
}

export function t(key) {
  return translate(currentLang, key);
}

// Traduz um elemento com data-i18n (e, opcionalmente, data-i18n-attr).
export function translateElement(el) {
  const key = el.dataset.i18n;
  const value = lookup(currentLang, key);
  if (value === undefined) return;

  const attr = el.dataset.i18nAttr;
  if (attr) {
    el.setAttribute(attr, value);
  } else if (htmlKeys.has(key)) {
    el.innerHTML = value;
  } else {
    el.textContent = value;
  }
}

function setLanguage(lang, { persist = false } = {}) {
  const dict = translations[lang];
  if (!dict) return;

  currentLang = lang;
  if (persist) saveLanguage(lang);

  document.querySelectorAll('[data-i18n]').forEach(translateElement);

  // Cada página declara <html data-page="id"> e tem título e descrição próprios (page.<id>.*);
  // sem o atributo, a página mantém o que veio no HTML em vez de herdar os da home.
  const root = document.documentElement;
  root.lang = lang === 'pt-br' ? 'pt-BR' : 'en';
  const page = root.dataset.page;
  const title = page && lookup(lang, `page.${page}.title`);
  const description = page && lookup(lang, `page.${page}.description`);
  if (title) document.title = title;
  if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);

  // O botão mostra o idioma para o qual vai trocar.
  const toggleBtn = document.getElementById('lang-toggle');
  if (toggleBtn) toggleBtn.textContent = lang === 'en' ? 'PT-BR' : 'EN';

  notifyChange(lang);
}

export function initI18n({ onChange } = {}) {
  if (onChange) notifyChange = onChange;

  // A escolha manual é salva e prevalece sobre o idioma do navegador.
  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    setLanguage(currentLang === 'en' ? 'pt-br' : 'en', { persist: true });
  });

  setLanguage(detectLanguage());
}

/** Troca e salva o idioma, como o botão (usado pelo terminal, que deixa o botão inerte). */
export function changeLanguage(lang) {
  setLanguage(lang, { persist: true });
}
