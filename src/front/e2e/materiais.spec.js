import { test, expect } from '@playwright/test';
import { abrirNovoOrcamento, cadastrarMaterial, calcularPrevia, irPara, preencherCliente, preencherLaje, toast, uid } from './helpers.js';

test.describe('Materiais', () => {
  test.beforeEach(async ({ page }) => {
    await abrirNovoOrcamento(page);
  });

  test('CT-FA07 – cadastrar um novo material', async ({ page }) => {
    const nome = `Treliça TG8 ${uid()}`;
    await cadastrarMaterial(page, { nome, unidade: 'm', preco: '12.5', categoria: 'Estrutura' });

    await expect(toast(page)).toHaveText('Material salvo na API.');
    const linha = page.getByRole('row', { name: new RegExp(nome) });
    await expect(linha).toContainText('R$ 12,50');
    await expect(linha).toContainText('Estrutura');
  });

  test('CT-FA08 – importar lista de materiais em lote', async ({ page }) => {
    const id = uid();
    await irPara(page, 'Materiais cadastrados');
    await page.locator('textarea').fill(`Arame recozido ${id};kg;18,90;Ferragem\nEspaçador ${id};un;0,35;Acessórios`);
    await page.getByRole('button', { name: 'Importar materiais' }).click();

    await expect(toast(page)).toHaveText('2 material(is) importado(s).');
    await expect(page.getByRole('row', { name: new RegExp(`Arame recozido ${id}`) })).toContainText('R$ 18,90');
    await expect(page.getByRole('row', { name: new RegExp(`Espaçador ${id}`) })).toContainText('R$ 0,35');
  });

  test('CT-FA09 – editar e remover um material', async ({ page }) => {
    const nome = `Malha Q92 ${uid()}`;
    await cadastrarMaterial(page, { nome, preco: '50' });

    await page.getByRole('row', { name: new RegExp(nome) }).getByRole('button', { name: 'Editar' }).click();
    await expect(page.getByRole('heading', { name: 'Editar material' })).toBeVisible();
    await page.getByLabel('Preço unitário').fill('65.4');
    await page.getByRole('button', { name: 'Salvar alterações' }).click();
    await expect(page.getByRole('row', { name: new RegExp(nome) })).toContainText('R$ 65,40');

    await page.getByRole('row', { name: new RegExp(nome) }).getByRole('button', { name: 'Remover' }).click();
    await expect(toast(page)).toHaveText('Material removido da API.');
    await expect(page.getByRole('row', { name: new RegExp(nome) })).toHaveCount(0);
  });

  test('CT-FA10 – adicionar material extra ao orçamento atual', async ({ page }) => {
    const nome = `Escora metálica ${uid()}`;
    await cadastrarMaterial(page, { nome, preco: '25', categoria: 'Escoramento' });

    await irPara(page, 'Novo orçamento');
    await preencherCliente(page, { nome: 'Carlos Lima' });
    await preencherLaje(page, 0, { comprimento: '4,00', largura: '3,00' });
    await page.getByRole('button', { name: 'Materiais', exact: true }).click();

    const produto = page.locator('.productCard', { hasText: nome });
    await produto.getByRole('button', { name: `Aumentar ${nome}` }).click();
    await produto.getByRole('button', { name: `Aumentar ${nome}` }).click();
    await produto.getByRole('button', { name: '+ Adicionar' }).click();
    await expect(page.locator('.extrasSummary')).toContainText('R$ 75,00');
    await page.getByRole('button', { name: 'Confirmar seleção' }).click();

    await calcularPrevia(page);
    await expect(page.locator('.resultMetrics')).toContainText('R$ 1.081,74');
  });
});
