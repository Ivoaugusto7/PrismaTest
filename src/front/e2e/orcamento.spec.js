import { test, expect } from '@playwright/test';
import { abrirNovoOrcamento, calcularPrevia, irPara, preencherCliente, preencherLaje, toast, uid } from './helpers.js';

test.describe('Orçamento de lajes', () => {
  test.beforeEach(async ({ page }) => {
    await abrirNovoOrcamento(page);
  });

  test('CT-FA01 – calcular prévia de laje regular válida', async ({ page }) => {
    await preencherCliente(page, { nome: 'Ana Ribeiro' });
    await preencherLaje(page, 0, { ambiente: 'Sala', comprimento: '4,00', largura: '3,00' });
    await calcularPrevia(page);

    await expect(page.getByRole('heading', { name: 'Resultado do orçamento' })).toBeVisible();
    const metricas = page.locator('.resultMetrics');
    await expect(metricas).toContainText('12,00 m²');
    await expect(metricas).toContainText('0,48 m³');
    await expect(metricas).toContainText('R$ 1.006,74');
    await expect(page.locator('.compositionRow', { hasText: 'Vigotas treliçadas' })).toContainText('7');
  });

  test('CT-FA02 – impedir cálculo sem o nome do cliente', async ({ page }) => {
    await preencherLaje(page, 0, { comprimento: '4,00', largura: '3,00' });
    await page.getByLabel('Cidade', { exact: true }).fill('Contagem');
    await calcularPrevia(page);

    await expect(toast(page)).toHaveText('Informe o nome do cliente.');
    await expect(page.getByRole('heading', { name: 'Dados do cliente' })).toBeVisible();
  });

  test('CT-FA03 – impedir cálculo com comprimento igual a zero', async ({ page }) => {
    await preencherCliente(page);
    await preencherLaje(page, 0, { comprimento: '0', largura: '3,00' });
    await calcularPrevia(page);

    await expect(toast(page)).toHaveText('Ambiente 1: comprimento deve ser maior que zero.');
    await expect(page.locator('.lajeBlock').first().getByText('Maior que zero.')).toBeVisible();
  });

  test('CT-FA04 – calcular laje irregular pela média das larguras', async ({ page }) => {
    await preencherCliente(page);
    const bloco = await preencherLaje(page, 0, { ambiente: 'Varanda', comprimento: '5,00', largura: '4,00' });
    await bloco.getByText('Laje irregular').click();
    await bloco.getByLabel('Largura menor (m)').fill('2,00');
    await calcularPrevia(page);

    await expect(page.locator('.resultMetrics')).toContainText('15,00 m²');
    await expect(page.locator('.slabList')).toContainText('TR8 irregular');
  });

  test('CT-FA05 – somar a área de múltiplos ambientes', async ({ page }) => {
    await preencherCliente(page);
    await preencherLaje(page, 0, { ambiente: 'Sala', comprimento: '4,00', largura: '3,00' });
    await page.getByRole('button', { name: '+ Adicionar ambiente' }).click();
    await preencherLaje(page, 1, { ambiente: 'Quarto', comprimento: '3,00', largura: '3,00', quantidade: 2 });
    await calcularPrevia(page);

    await expect(page.locator('.resultMetrics')).toContainText('30,00 m²');
    await expect(page.locator('.slabList article')).toHaveCount(2);
  });

  test('CT-FA06 – finalizar orçamento e localizá-lo no histórico', async ({ page }) => {
    const nome = `Cliente FA06 ${uid()}`;
    await preencherCliente(page, { nome, cidade: 'Betim' });
    await preencherLaje(page, 0, { comprimento: '4,00', largura: '3,00' });
    await calcularPrevia(page);
    await page.getByRole('button', { name: 'Finalizar Orçamento' }).click();

    await expect(toast(page)).toHaveText('Orçamento salvo na API.');
    await expect(page.getByRole('dialog', { name: 'Prévia do orçamento em PDF' })).toBeVisible();
    await page.getByRole('button', { name: 'Fechar' }).click();

    await irPara(page, 'Histórico');
    await page.getByPlaceholder('Digite para filtrar').fill(nome);
    const card = page.locator('.historyCards article');
    await expect(card).toHaveCount(1);
    await expect(card).toContainText('Betim');
    await expect(card).toContainText('R$ 1.006,74');
  });
});
