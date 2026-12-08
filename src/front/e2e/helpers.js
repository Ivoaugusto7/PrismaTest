import { expect } from '@playwright/test';

export function uid() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase();
}

export async function abrirNovoOrcamento(page) {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Dados do cliente' })).toBeVisible();
}

export async function preencherCliente(page, { nome = 'Cliente Teste', cidade = 'Contagem', telefone = '31999998888' } = {}) {
  await page.getByLabel('Cliente', { exact: true }).fill(nome);
  await page.getByLabel('Telefone').fill(telefone);
  await page.getByLabel('Cidade', { exact: true }).fill(cidade);
  await page.getByLabel('Endereço da obra').fill('Rua das Lajes, 100 - Centro');
}

export async function preencherLaje(page, i, { ambiente, comprimento, largura, quantidade } = {}) {
  const bloco = page.locator('.lajeBlock').nth(i);
  if (ambiente) await bloco.getByLabel('Ambiente / cômodo').fill(ambiente);
  if (comprimento !== undefined) await bloco.getByLabel('Comprimento (m)').fill(String(comprimento));
  if (largura !== undefined) await bloco.getByLabel('Largura (m)').fill(String(largura));
  if (quantidade !== undefined) await bloco.getByLabel('Quantidade de lajes').fill(String(quantidade));
  return bloco;
}

export async function calcularPrevia(page) {
  await page.getByRole('button', { name: 'Calcular prévia' }).click();
}

export function toast(page) {
  return page.locator('.toast');
}

export async function irPara(page, menu) {
  await page.locator('.sidebar').getByRole('button', { name: menu }).click();
}

export async function cadastrarMaterial(page, { nome, unidade = 'un', preco, categoria = 'Teste' }) {
  await irPara(page, 'Materiais cadastrados');
  const form = page.locator('section.card', { has: page.getByRole('heading', { name: /material$/ }) }).first();
  await form.getByLabel('Material').fill(nome);
  await form.getByLabel('Unidade').fill(unidade);
  await form.getByLabel('Preço unitário').fill(String(preco));
  await form.getByLabel('Categoria').fill(categoria);
  await page.getByRole('button', { name: 'Cadastrar material' }).click();
  await expect(page.getByRole('row', { name: new RegExp(nome) })).toBeVisible();
}
