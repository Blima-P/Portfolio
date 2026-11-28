// Detecção de idioma e lookup do i18n do site (js/i18n.js), sem navegador.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { lookup, pickLanguage, translate } from '../../js/i18n.js';
import { translations } from '../../js/translations.js';

test('escolha salva prevalece sobre o idioma do navegador', () => {
  assert.equal(pickLanguage('en', 'pt-BR'), 'en');
  assert.equal(pickLanguage('pt-br', 'en-US'), 'pt-br');
});

test('escolha salva inválida é ignorada (inclusive nomes do protótipo)', () => {
  for (const saved of ['fr', 'EN', 'pt', '__proto__', 'constructor', 'toString', '']) {
    assert.equal(pickLanguage(saved, 'en-US'), 'en', `salvo: ${saved}`);
    assert.equal(pickLanguage(saved, 'pt-BR'), 'pt-br', `salvo: ${saved}`);
  }
});

test('idioma do navegador: pt* → pt-br, qualquer outro → en', () => {
  for (const preferred of ['pt-BR', 'pt-PT', 'pt', 'PT-br'])
    assert.equal(pickLanguage(null, preferred), 'pt-br');
  for (const preferred of ['en-US', 'en', 'es-ES', 'fr', 'de-DE'])
    assert.equal(pickLanguage(null, preferred), 'en');
});

test('sem escolha salva nem idioma do navegador, fica no pt-br', () => {
  assert.equal(pickLanguage(null, ''), 'pt-br');
  assert.equal(pickLanguage(undefined, undefined), 'pt-br');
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

test('translate cai no pt-br e, sem a chave, devolve texto vazio', () => {
  assert.equal(translate('en', 'page.home.title'), translations.en['page.home.title']);
  assert.equal(translate('fr', 'page.home.title'), translations['pt-br']['page.home.title']);
  assert.equal(translate('en', 'chave.inexistente'), '');
  assert.equal(translate('en', 'constructor'), '');
});
