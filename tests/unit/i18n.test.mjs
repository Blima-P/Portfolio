// Detecção de idioma e lookup do i18n do site (js/i18n.js), sem navegador.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { lookup, pickLanguage, translate } from '../../js/i18n.js';
import { translations } from '../../js/translations.js';

const browser = (lang) => () => lang;

test('escolha salva prevalece e nem consulta o idioma do navegador', () => {
  const never = () => assert.fail('o navegador não deveria ser consultado');
  assert.equal(pickLanguage('en', never), 'en');
  assert.equal(pickLanguage('pt-br', never), 'pt-br');
});

test('escolha salva inválida é ignorada (inclusive nomes do protótipo)', () => {
  for (const saved of ['fr', 'EN', 'pt', '__proto__', 'constructor', 'toString', '']) {
    assert.equal(pickLanguage(saved, browser('en-US')), 'en', `salvo: ${saved}`);
    assert.equal(pickLanguage(saved, browser('pt-BR')), 'pt-br', `salvo: ${saved}`);
  }
});

test('idioma do navegador: pt* → pt-br, qualquer outro → en', () => {
  for (const lang of ['pt-BR', 'pt-PT', 'pt', 'PT-br'])
    assert.equal(pickLanguage(null, browser(lang)), 'pt-br');
  for (const lang of ['en-US', 'en', 'es-ES', 'fr', 'de-DE'])
    assert.equal(pickLanguage(null, browser(lang)), 'en');
});

test('sem escolha salva nem idioma do navegador, fica no pt-br', () => {
  assert.equal(pickLanguage(null, browser('')), 'pt-br');
  assert.equal(pickLanguage(undefined, browser(undefined)), 'pt-br');
});

test('lookup devolve só chaves próprias do idioma pedido', () => {
  assert.equal(lookup('en', 'page.home.title'), translations.en['page.home.title']);
  assert.equal(lookup('pt-br', 'page.home.title'), translations['pt-br']['page.home.title']);
  assert.notEqual(lookup('en', 'page.home.title'), lookup('pt-br', 'page.home.title'));
  for (const key of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'chave.inexistente']) {
    assert.equal(lookup('en', key), undefined, key);
  }
});

test('lookup com idioma desconhecido ou do protótipo não quebra nem vaza', () => {
  for (const lang of ['fr', '__proto__', 'constructor', undefined]) {
    assert.equal(lookup(lang, 'page.home.title'), undefined, String(lang));
    assert.equal(lookup(lang, 'toString'), undefined, String(lang));
  }
});

test('translate cai no pt-br quando falta a chave no idioma ou o idioma não existe', () => {
  const dicts = { 'pt-br': { a: 'só em pt', b: 'B pt' }, en: { b: 'B en' } };
  assert.equal(translate('en', 'b', dicts), 'B en');
  assert.equal(translate('en', 'a', dicts), 'só em pt');
  assert.equal(translate('fr', 'b', dicts), 'B pt');
  assert.equal(translate('en', 'c', dicts), '');
  assert.equal(translate('en', 'constructor', dicts), '');
});

test('translate usa o dicionário do site por padrão', () => {
  assert.equal(translate('en', 'page.home.title'), translations.en['page.home.title']);
  assert.equal(translate('fr', 'page.home.title'), translations['pt-br']['page.home.title']);
});
