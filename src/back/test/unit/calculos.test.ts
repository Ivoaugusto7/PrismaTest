import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  arredondamentoCasaLajes,
  calcularLaje,
  calcularOrcamento,
  calcularTotais,
} from '../../src/services/calculos.service.js';

const parametrosPadrao = {
  tipoLaje: 'TR8',
  enchimento: 'Isopor (EPS)',
  capaConcreto: 4,
  intereixo: 42,
  perdaTecnica: 5,
  precoM2: 79.9,
  valorFrete: 0,
  reforco: 0,
};

describe('CT-U01 – arredondamentoCasaLajes (regra da empresa)', () => {
  test('arredonda para baixo quando a parte decimal é menor ou igual a 0,5', () => {
    assert.equal(arredondamentoCasaLajes(7.14), 7);
    assert.equal(arredondamentoCasaLajes(7.5), 7);
  });

  test('arredonda para cima quando a parte decimal é maior que 0,5', () => {
    assert.equal(arredondamentoCasaLajes(7.51), 8);
    assert.equal(arredondamentoCasaLajes(9.52), 10);
  });

  test('mantém inteiros e trata valores inválidos como zero', () => {
    assert.equal(arredondamentoCasaLajes(7), 7);
    assert.equal(arredondamentoCasaLajes(Number.NaN), 0);
  });
});

describe('CT-U04 – calcularLaje para laje regular', () => {
  test('calcula área, concreto, isopor, malha, vigotas e valor de uma laje 4 m x 3 m', () => {
    const r = calcularLaje({ comprimento: '4,00', largura: '3,00', quantidade: 1 }, parametrosPadrao);

    assert.equal(r.areaUnit, 12);
    assert.equal(r.areaTotal, 12);
    assert.equal(r.areaComPerda, 12.6);
    assert.equal(r.concreto, 0.48);
    assert.equal(r.isopor, 29);
    assert.equal(r.malha, 2);
    assert.equal(r.vigotas, 7);
    assert.equal(r.valorMateriais, 1006.74);
    assert.equal(r.observacao, 'Laje regular');
    assert.deepEqual(r.medidasProgressivas, []);
  });

  test('multiplica área e vigotas pela quantidade de lajes iguais', () => {
    const r = calcularLaje({ comprimento: 4, largura: 3, quantidade: 3 }, parametrosPadrao);
    assert.equal(r.areaTotal, 36);
    assert.equal(r.vigotas, 21);
  });
});

describe('CT-U05 – calcularLaje para laje irregular (trapézio)', () => {
  test('usa a média das larguras e gera as medidas progressivas das vigotas', () => {
    const r = calcularLaje(
      { comprimento: 5, largura: 4, ladoMenor: 2, irregular: true, quantidade: 1 },
      parametrosPadrao,
    );

    assert.equal(r.areaUnit, 15);
    assert.equal(r.qtdFaixas, 10);
    assert.equal(r.reducaoPorFaixa, 0.2);
    assert.equal(r.medidasProgressivas.length, 11);
    assert.equal(r.medidasProgressivas[0], 4);
    assert.equal(r.medidasProgressivas[10], 2);
    assert.equal(r.observacao, 'Laje irregular: média das larguras (4m e 2m).');
  });
});

describe('CT-U06 – calcularTotais e calcularOrcamento', () => {
  test('soma ambientes, frete e reforço no valor total', () => {
    const lajes = [
      { ambiente: 'Sala', comprimento: 4, largura: 3, quantidade: 1 },
      { ambiente: 'Quarto', comprimento: 3, largura: 3, quantidade: 2 },
    ];
    const parametros = { ...parametrosPadrao, valorFrete: '150,00', reforco: 50 };
    const calculos = lajes.map((laje) => calcularLaje(laje, parametros));
    const total = calcularTotais(calculos, lajes, parametros);

    assert.equal(total.area, 30);
    assert.equal(total.quantidadeLajes, 3);
    assert.equal(total.frete, 150);
    assert.equal(total.reforco, 50);
    assert.equal(total.materiais, 2516.85);
    assert.equal(total.valor, 2716.85);
  });

  test('calcularOrcamento atribui o frete apenas ao primeiro item', () => {
    const { itens } = calcularOrcamento(
      [{ comprimento: 4, largura: 3 }, { comprimento: 2, largura: 2 }],
      { ...parametrosPadrao, valorFrete: 100 },
    );
    assert.equal(itens[0].valorFrete, 100);
    assert.equal(itens[1].valorFrete, 0);
    assert.equal(itens[1].descricaoAmbiente, 'Ambiente 2');
  });
});

describe('CT-U10 – consumo do enchimento cerâmico (tijolo)', () => {
  test('laje 4 m x 3 m com tijolo (11 peças/m²) deve resultar em 132 peças', { todo: 'DEF-01 – consumo do enchimento ignorado no back-end' }, () => {
    const r = calcularLaje(
      { comprimento: 4, largura: 3, quantidade: 1 },
      { ...parametrosPadrao, enchimento: 'Tijolo', intereixo: 45, consumoEnchimentoM2: 11 } as never,
    );
    assert.equal(r.isopor, 132);
  });
});
