import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNumber, parsePositiveInteger, round } from '../../src/utils/numbers.js';

describe('CT-U02 – parseNumber converte valores no formato brasileiro', () => {
  test('converte número com vírgula decimal e ponto de milhar', () => {
    assert.equal(parseNumber('1.234,56'), 1234.56);
    assert.equal(parseNumber('12,5'), 12.5);
  });

  test('aceita ponto decimal quando não há vírgula e ignora espaços', () => {
    assert.equal(parseNumber('  3.75 '), 3.75);
    assert.equal(parseNumber(42), 42);
  });

  test('retorna 0 para entradas vazias, nulas, não numéricas ou infinitas', () => {
    assert.equal(parseNumber(''), 0);
    assert.equal(parseNumber(null), 0);
    assert.equal(parseNumber(undefined), 0);
    assert.equal(parseNumber('abc'), 0);
    assert.equal(parseNumber(Number.POSITIVE_INFINITY), 0);
  });
});

describe('CT-U03 – parsePositiveInteger e round', () => {
  test('parsePositiveInteger trunca decimais e usa fallback para valores não positivos', () => {
    assert.equal(parsePositiveInteger('3'), 3);
    assert.equal(parsePositiveInteger('2,9'), 2);
    assert.equal(parsePositiveInteger('0'), 1);
    assert.equal(parsePositiveInteger(-2), 1);
    assert.equal(parsePositiveInteger('x', 5), 5);
  });

  test('round arredonda corretamente casas decimais (incluindo caso 1.005)', () => {
    assert.equal(round(1.005, 2), 1.01);
    assert.equal(round(2.3456, 3), 2.346);
    assert.equal(round(10), 10);
  });
});
