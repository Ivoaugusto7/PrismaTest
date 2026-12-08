import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { validateOrcamento } from '../../src/lib/validators.js';
import { initialParametros } from '../../src/constants/defaults.js';

const clienteValido = { nome: 'Maria Souza', telefone: '', cidade: 'Contagem', endereco: '' };
const lajeValida = { ambiente: 'Sala', comprimento: '4,00', largura: '3,00', quantidade: 1, irregular: false };

describe('CT-U08 – validateOrcamento', () => {
  test('não retorna erros para um orçamento completo e válido', () => {
    assert.deepEqual(validateOrcamento(clienteValido, [lajeValida], initialParametros), []);
  });

  test('exige nome do cliente e cidade da obra', () => {
    const erros = validateOrcamento({ ...clienteValido, nome: '  ', cidade: '' }, [lajeValida], initialParametros);
    assert.deepEqual(erros, ['Informe o nome do cliente.', 'Informe a cidade da obra.']);
  });

  test('valida medidas da laje usando o nome do ambiente na mensagem', () => {
    const erros = validateOrcamento(clienteValido, [{ ...lajeValida, comprimento: '0', largura: '' }], initialParametros);
    assert.deepEqual(erros, [
      'Sala: comprimento deve ser maior que zero.',
      'Sala: largura maior deve ser maior que zero.',
    ]);
  });

  test('valida largura menor de laje irregular', () => {
    const erros = validateOrcamento(clienteValido, [{ ...lajeValida, irregular: true, ladoMenor: '3,50' }], initialParametros);
    assert.deepEqual(erros, ['Sala: largura menor precisa ser menor que a largura maior.']);
  });

  test('rejeita parâmetros negativos ou zerados', () => {
    const erros = validateOrcamento(clienteValido, [lajeValida], {
      ...initialParametros, capaConcreto: 0, precoM2: '-1', valorFrete: '-10',
    });
    assert.deepEqual(erros, [
      'Capa de concreto deve ser maior que zero.',
      'Preço visual por m² não pode ser negativo.',
      'Frete não pode ser negativo.',
    ]);
  });
});
