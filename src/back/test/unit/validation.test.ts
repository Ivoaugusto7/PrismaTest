import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularOrcamentoSchema, materialSchema } from '../../src/services/validation.js';

function mensagens(resultado: ReturnType<typeof calcularOrcamentoSchema.safeParse>) {
  return resultado.success ? [] : resultado.error.issues.map((issue) => issue.message);
}

describe('CT-U07 – schemas de validação (Zod)', () => {
  test('aceita uma laje válida e aplica parâmetros padrão', () => {
    const r = calcularOrcamentoSchema.safeParse({ lajes: [{ comprimento: '4,00', largura: 3 }] });
    assert.equal(r.success, true);
  });

  test('rejeita comprimento zero, largura negativa e quantidade fracionada', () => {
    const r = calcularOrcamentoSchema.safeParse({
      lajes: [{ comprimento: 0, largura: -1, quantidade: 1.5 }],
    });
    assert.deepEqual(mensagens(r), [
      'Comprimento deve ser maior que zero.',
      'Largura deve ser maior que zero.',
      'Quantidade deve ser um inteiro maior ou igual a 1.',
    ]);
  });

  test('rejeita laje irregular com largura menor maior ou igual à largura maior', () => {
    const r = calcularOrcamentoSchema.safeParse({
      lajes: [{ comprimento: 4, largura: 3, ladoMenor: 3, irregular: true }],
    });
    assert.deepEqual(mensagens(r), ['A largura menor deve ser menor que a largura maior.']);
  });

  test('rejeita lista de lajes vazia', () => {
    assert.equal(calcularOrcamentoSchema.safeParse({ lajes: [] }).success, false);
  });

  test('materialSchema exige nome e aceita apenas imagens PNG/JPEG/WebP', () => {
    assert.equal(materialSchema.safeParse({ preco: 10 }).success, false);
    assert.equal(materialSchema.safeParse({ nome: 'Malha POP', imagem: 'data:image/gif;base64,AAA' }).success, false);
    assert.equal(materialSchema.safeParse({ nome: 'Malha POP', imagem: 'data:image/png;base64,AAA' }).success, true);
  });
});
