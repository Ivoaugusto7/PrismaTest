import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDecimal, formatInteger, formatPhone, isValidPhone, onlyDigits } from '../../src/lib/inputMasks.js';

describe('CT-U09 – máscaras de telefone, decimal e inteiro', () => {
  test('formatPhone aplica máscara progressiva para fixo e celular', () => {
    assert.equal(formatPhone('31'), '31');
    assert.equal(formatPhone('3133'), '(31) 33');
    assert.equal(formatPhone('3133334444'), '(31) 3333-4444');
    assert.equal(formatPhone('31999998888'), '(31) 99999-8888');
    assert.equal(formatPhone('31 9 9999-8888 ramal'), '(31) 99999-8888');
  });

  test('isValidPhone aceita vazio, 10 ou 11 dígitos', () => {
    assert.equal(isValidPhone(''), true);
    assert.equal(isValidPhone('(31) 3333-4444'), true);
    assert.equal(isValidPhone('(31) 99999-8888'), true);
    assert.equal(isValidPhone('(31) 9999'), false);
  });

  test('formatDecimal formata no padrão pt-BR', () => {
    assert.equal(formatDecimal('4.5'), '4,50');
    assert.equal(formatDecimal('1234,5', 1), '1.234,5');
    assert.equal(formatDecimal('abc'), '0,00');
  });

  test('formatInteger remove não dígitos e garante o mínimo', () => {
    assert.equal(onlyDigits('a1b2c3'), '123');
    assert.equal(formatInteger('3 un'), '3');
    assert.equal(formatInteger('0'), '1');
    assert.equal(formatInteger(''), '1');
  });
});
