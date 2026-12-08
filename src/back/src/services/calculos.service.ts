import { parseNumber, parsePositiveInteger, round } from '../utils/numbers.js';

export type LajeInput = {
  ambiente?: string;
  descricaoAmbiente?: string;
  comprimento?: unknown;
  largura?: unknown;
  ladoMenor?: unknown;
  quantidade?: unknown;
  irregular?: boolean;
  sentido?: string;
};

export type ParametrosCalculoInput = {
  tipoLaje?: string;
  enchimento?: string;
  capaConcreto?: unknown;
  intereixo?: unknown;
  perdaTecnica?: unknown;
  precoM2?: unknown;
  valorFrete?: unknown;
  reforco?: unknown;
};

export type CalculoLaje = {
  areaUnit: number;
  areaTotal: number;
  areaComPerda: number;
  concreto: number;
  isopor: number;
  malha: number;
  vigotas: number;
  valorMateriais: number;
  valorSubtotal: number;
  observacao: string;
  qtdFaixas: number;
  reducaoPorFaixa: number;
  medidasProgressivas: number[];
};

export function arredondamentoCasaLajes(value: number): number {
  const safeValue = Number(value) || 0;
  const inteiro = Math.floor(safeValue);
  const decimal = safeValue - inteiro;
  return decimal <= 0.5 ? inteiro : Math.ceil(safeValue);
}

function resolveIntereixo(parametros: ParametrosCalculoInput): number {
  const explicit = parseNumber(parametros.intereixo);
  if (explicit > 0) return explicit / 100;

  const enchimento = String(parametros.enchimento || '').toLowerCase();
  if (enchimento.includes('tijolo') || enchimento.includes('cerâmica') || enchimento.includes('ceramica')) {
    return 0.45;
  }

  return 0.42;
}

const CAPA_PADRAO_METROS = 0.04;
const CONSUMO_ISOPOR_M2 = 2.4;
const AREA_POR_MALHA_M2 = 6;

type GeometriaLaje = Pick<CalculoLaje, 'areaUnit' | 'observacao' | 'qtdFaixas' | 'reducaoPorFaixa' | 'medidasProgressivas'>;

function calcularGeometria(comprimento: number, largura: number, ladoMenor: number, irregular: boolean, intereixoMetros: number): GeometriaLaje {
  const qtdFaixas = largura > 0 ? arredondamentoCasaLajes(largura / intereixoMetros) : 0;
  const ehIrregular = irregular && ladoMenor > 0 && largura > ladoMenor;

  if (!ehIrregular) {
    return { areaUnit: comprimento * largura, observacao: 'Laje regular', qtdFaixas, reducaoPorFaixa: 0, medidasProgressivas: [] };
  }

  const reducaoPorFaixa = qtdFaixas > 0 ? round((largura - ladoMenor) / qtdFaixas, 2) : 0;
  const medidasProgressivas = Array.from({ length: qtdFaixas + 1 }, (_, index) =>
    round(Math.max(0, largura - reducaoPorFaixa * index), 2));

  return {
    areaUnit: ((largura + ladoMenor) / 2) * comprimento,
    observacao: `Laje irregular: média das larguras (${round(largura, 2)}m e ${round(ladoMenor, 2)}m).`,
    qtdFaixas,
    reducaoPorFaixa,
    medidasProgressivas,
  };
}

export function calcularLaje(laje: LajeInput, parametros: ParametrosCalculoInput): CalculoLaje {
  const comprimento = Math.max(0, parseNumber(laje.comprimento));
  const largura = Math.max(0, parseNumber(laje.largura));
  const ladoMenor = Math.max(0, parseNumber(laje.ladoMenor));
  const quantidade = parsePositiveInteger(laje.quantidade, 1);
  const intereixoMetros = Math.max(0.01, resolveIntereixo(parametros));
  const capaMetros = Math.max(0, parseNumber(parametros.capaConcreto) / 100 || CAPA_PADRAO_METROS);
  const perda = Math.max(0, parseNumber(parametros.perdaTecnica) / 100);

  const geometria = calcularGeometria(comprimento, largura, ladoMenor, Boolean(laje.irregular), intereixoMetros);
  const areaTotal = geometria.areaUnit * quantidade;
  const areaComPerda = areaTotal * (1 + perda);
  const valorMateriais = round(areaComPerda * parseNumber(parametros.precoM2), 2);

  return {
    ...geometria,
    areaUnit: round(geometria.areaUnit, 3),
    areaTotal: round(areaTotal, 3),
    areaComPerda: round(areaComPerda, 3),
    concreto: round(areaTotal * capaMetros, 3),
    isopor: Math.ceil(areaTotal * CONSUMO_ISOPOR_M2),
    malha: round(areaTotal / AREA_POR_MALHA_M2, 3),
    vigotas: geometria.qtdFaixas * quantidade,
    valorMateriais,
    valorSubtotal: valorMateriais,
  };
}

function somar(calculos: CalculoLaje[], campo: 'areaTotal' | 'concreto' | 'isopor' | 'malha' | 'vigotas' | 'valorMateriais'): number {
  return calculos.reduce((acc, calc) => acc + calc[campo], 0);
}

export function calcularTotais(calculos: CalculoLaje[], lajes: LajeInput[], parametros: ParametrosCalculoInput) {
  const materiais = somar(calculos, 'valorMateriais');
  const frete = Math.max(0, parseNumber(parametros.valorFrete));
  const reforco = Math.max(0, parseNumber(parametros.reforco));

  return {
    area: round(somar(calculos, 'areaTotal'), 3),
    concreto: round(somar(calculos, 'concreto'), 3),
    isopor: somar(calculos, 'isopor'),
    malha: round(somar(calculos, 'malha'), 3),
    vigotas: somar(calculos, 'vigotas'),
    materiais: round(materiais, 2),
    frete: round(frete, 2),
    reforco: round(reforco, 2),
    valor: round(materiais + frete + reforco, 2),
    quantidadeLajes: lajes.reduce((sum, item) => sum + parsePositiveInteger(item.quantidade, 1), 0),
  };
}

export function calcularOrcamento(lajes: LajeInput[], parametros: ParametrosCalculoInput) {
  const calculos = lajes.map((laje) => calcularLaje(laje, parametros));
  const total = calcularTotais(calculos, lajes, parametros);

  const itens = lajes.map((laje, index) => {
    const calc = calculos[index];

    return {
      descricaoAmbiente: laje.ambiente ?? laje.descricaoAmbiente ?? `Ambiente ${index + 1}`,
      comprimento: parseNumber(laje.comprimento),
      largura: parseNumber(laje.largura),
      ladoMenor: parseNumber(laje.ladoMenor),
      irregular: Boolean(laje.irregular),
      quantidade: parsePositiveInteger(laje.quantidade, 1),
      sentido: laje.sentido ?? 'Menor vão',
      tipoLaje: parametros.tipoLaje ?? 'Treliçada Isopor H8',
      reforco: parseNumber(parametros.reforco) > 0,
      qtdVigotas: calc.vigotas,
      qtdLajotas: calc.isopor,
      qtdCimento: calc.concreto,
      qtdAco: calc.malha,
      valorMateriais: calc.valorMateriais,
      valorFrete: index === 0 ? total.frete : 0,
      valorSubtotal: calc.valorSubtotal,
      observacoesTecnicas: calc.observacao,
      medidasProgressivas: calc.medidasProgressivas,
    };
  });

  return { calculos, total, itens };
}
