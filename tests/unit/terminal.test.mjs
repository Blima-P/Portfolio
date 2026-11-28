// Parser e autocompletar do terminal (js/terminal.js), sem navegador.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { completeInput, findCommand, parseCommand, PROJECTS } from '../../js/terminal.js';

const LANGS = ['en', 'pt-br'];

test('parseCommand separa o nome do argumento', () => {
  assert.deepEqual(parseCommand('help'), { name: 'help', arg: '' });
  assert.deepEqual(parseCommand('open socialtech'), { name: 'open', arg: 'socialtech' });
  assert.deepEqual(parseCommand('lang   en'), { name: 'lang', arg: 'en' });
  assert.deepEqual(parseCommand('open a\tb'), { name: 'open', arg: 'a b' });
});

test('findCommand acha os comandos nos dois idiomas', () => {
  for (const lang of LANGS) {
    assert.equal(typeof findCommand(lang, 'help'), 'string', lang);
    assert.equal(typeof findCommand(lang, 'open'), 'function', lang);
    assert.equal(typeof findCommand(lang, 'clear'), 'symbol', lang);
    assert.equal(typeof findCommand(lang, 'exit'), 'symbol', lang);
    assert.notEqual(findCommand(lang, 'clear'), findCommand(lang, 'exit'), lang);
  }
  assert.notEqual(findCommand('en', 'help'), findCommand('pt-br', 'help'));
});

test('findCommand não trata nomes do protótipo nem desconhecidos como comando', () => {
  for (const lang of LANGS) {
    for (const name of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'ls', '']) {
      assert.equal(findCommand(lang, name), undefined, `${lang}: ${name}`);
    }
  }
});

test('findCommand com idioma desconhecido usa o inglês', () => {
  assert.equal(findCommand('fr', 'help'), findCommand('en', 'help'));
  assert.equal(findCommand('__proto__', 'help'), findCommand('en', 'help'));
});

test('Tab completa um comando único e ignora maiúsculas', () => {
  for (const lang of LANGS) {
    assert.deepEqual(completeInput('he', lang), { value: 'help' }, lang);
    assert.deepEqual(completeInput('HE', lang), { value: 'help' }, lang);
    assert.deepEqual(completeInput('ex', lang), { value: 'exit' }, lang);
  }
});

test('comando que pede argumento ganha o espaço', () => {
  assert.deepEqual(completeInput('op', 'en'), { value: 'open ' });
  assert.deepEqual(completeInput('th', 'en'), { value: 'theme ' });
  assert.deepEqual(completeInput('la', 'pt-br'), { value: 'lang ' });
});

test('vários candidatos: completa o prefixo comum ou lista as opções', () => {
  assert.deepEqual(completeInput('s', 'en'), { list: ['skills', 'secret'] });
  assert.deepEqual(completeInput('se', 'en'), { value: 'secret' });
  assert.deepEqual(completeInput('c', 'en'), { list: ['contact', 'cv', 'clear'] });
  assert.deepEqual(completeInput('co', 'en'), { value: 'contact' });
});

test('Tab completa os argumentos de open, theme e lang', () => {
  assert.deepEqual(completeInput('open ', 'en'), { list: Object.keys(PROJECTS) });
  assert.deepEqual(completeInput('open so', 'en'), { value: 'open socialtech' });
  assert.deepEqual(completeInput('Open Car', 'en'), { value: 'open carteira-api' });
  assert.deepEqual(completeInput('open c', 'en'), { value: 'open ca' });
  assert.deepEqual(completeInput('open ca', 'en'), { list: ['carteira-api', 'campo-minado'] });
  assert.deepEqual(completeInput('theme ', 'en'), { list: ['dark', 'light'] });
  assert.deepEqual(completeInput('theme l', 'en'), { value: 'theme light' });
  assert.deepEqual(completeInput('lang p', 'pt-br'), { value: 'lang pt' });
});

test('sem o que fazer, o Tab segue o foco (null)', () => {
  const cases = {
    '': 'campo vazio',
    ' ': 'só espaço',
    xyz: 'nenhum comando',
    help: 'já completo',
    'open xyz': 'argumento inexistente',
    'open socialtech': 'argumento já completo',
    'theme dark': 'argumento já completo',
    'help me': 'comando sem argumentos',
    'open so cial': 'mais de um argumento',
  };
  for (const [text, why] of Object.entries(cases)) {
    assert.equal(completeInput(text, 'en'), null, `${JSON.stringify(text)}: ${why}`);
  }
});
