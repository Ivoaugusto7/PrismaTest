import { parseNumber, parsePositiveInteger } from './formatters.js';

function isBlank(value) {
  return !String(value ?? '').trim();
}

const PARAMETER_RULES = [
  ['capaConcreto', (valor) => valor <= 0, 'Capa de concreto deve ser maior que zero.'],
  ['intereixo', (valor) => valor <= 0, 'Intereixo deve ser maior que zero.'],
  ['perdaTecnica', (valor) => valor < 0, 'Perda técnica não pode ser negativa.'],
  ['precoM2', (valor) => valor < 0, 'Preço visual por m² não pode ser negativo.'],
  ['valorFrete', (valor) => valor < 0, 'Frete não pode ser negativo.'],
  ['reforco', (valor) => valor < 0, 'Reforço não pode ser negativo.'],
];

function validateCliente(cliente) {
  const errors = [];
  if (isBlank(cliente.nome)) errors.push('Informe o nome do cliente.');
  if (isBlank(cliente.cidade)) errors.push('Informe a cidade da obra.');
  return errors;
}

function validateLaje(laje, index) {
  const errors = [];
  const label = laje.ambiente?.trim() || `Ambiente ${index + 1}`;
  const comprimento = parseNumber(laje.comprimento);
  const largura = parseNumber(laje.largura);
  const ladoMenor = parseNumber(laje.ladoMenor);
  const quantidade = parsePositiveInteger(laje.quantidade, 1);

  if (isBlank(laje.ambiente)) errors.push(`Informe o nome do ${label}.`);
  if (comprimento <= 0) errors.push(`${label}: comprimento deve ser maior que zero.`);
  if (largura <= 0) errors.push(`${label}: largura maior deve ser maior que zero.`);
  if (quantidade < 1) errors.push(`${label}: quantidade deve ser pelo menos 1.`);

  if (laje.irregular) {
    if (ladoMenor <= 0) errors.push(`${label}: informe a largura menor da laje irregular.`);
    if (ladoMenor >= largura) errors.push(`${label}: largura menor precisa ser menor que a largura maior.`);
  }
  return errors;
}

function validateParametros(parametros) {
  return PARAMETER_RULES
    .filter(([campo, temErro]) => temErro(parseNumber(parametros[campo])))
    .map(([, , mensagem]) => mensagem);
}

export function validateOrcamento(cliente, lajes, parametros) {
  const listaLajes = Array.isArray(lajes) ? lajes : [];
  return [
    ...validateCliente(cliente),
    ...(listaLajes.length === 0 ? ['Informe pelo menos um ambiente/laje.'] : []),
    ...listaLajes.flatMap(validateLaje),
    ...validateParametros(parametros),
  ];
}
