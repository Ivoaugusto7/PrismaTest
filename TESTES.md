# Testes – PROLAJE (Teste e Manutenção de Software)

Trabalho final da disciplina **Teste e Manutenção de Software** aplicado ao TI **PROLAJE – Orçamento de Lajes Pré-Moldadas**.

| Entrega | Onde está |
|---|---|
| Plano de testes preenchido (template) | [`docs/testes/Plano_de_Testes_PROLAJE.docx`](docs/testes/Plano_de_Testes_PROLAJE.docx) (cópia em [PDF](docs/testes/Plano_de_Testes_PROLAJE.pdf)) |
| 10 testes de unidade | [`src/back/test/unit`](src/back/test/unit) (CT-U01 a CT-U07 e CT-U10) e [`src/front/tests/unit`](src/front/tests/unit) (CT-U08 e CT-U09) |
| 10 testes funcionais automatizados (Playwright) | [`src/front/e2e`](src/front/e2e) + [`src/front/playwright.config.js`](src/front/playwright.config.js) |
| 10 testes funcionais manuais (prints) | Seção 3 do plano de testes |
| 4 refatorações (prints antes/depois) | Seção 4 do plano de testes |
| Relatório de defeitos | Seção 5 do plano de testes |

## Pré-requisitos

- Node.js 22
- PostgreSQL 16 com um banco acessível pela `DATABASE_URL` de `src/back/.env` (copie de `.env.example`)

```bash
cd src/back
cp .env.example .env
npm ci
npm run db:generate
npm run db:deploy
npm run db:seed
```

```bash
cd src/front
npm ci
npx playwright install chromium
```

## Executando

Testes de unidade do back-end (cálculos, conversões e validação da API):

```bash
cd src/back && npm test
```

Testes de unidade do front-end (validação do formulário e máscaras):

```bash
cd src/front && npm test
```

Testes funcionais automatizados (sobem a API e o front-end automaticamente, se não estiverem rodando):

```bash
cd src/front && npx playwright test
```

Relatório HTML com prints de cada caso: `npx playwright show-report`.

> O caso **CT-U10** está marcado como `todo`: ele descreve o comportamento correto e falha de propósito enquanto o defeito **DEF-01** (consumo do enchimento cerâmico ignorado pela API) não for corrigido. Por isso a suíte termina verde, mas lista 1 falha conhecida.

## Resumo dos resultados (02/12/2026)

| Categoria | Executados | Aprovados | Reprovados |
|---|---|---|---|
| Unidade | 10 | 9 | 1 (CT-U10 – DEF-01) |
| Funcionais automatizados | 10 | 10 | 0 |
| Funcionais manuais | 10 | 8 | 2 (CT-FM04 – DEF-01; CT-FM07 – DEF-02) |

Defeitos registrados: DEF-01 a DEF-09 (detalhes e propostas de solução na seção 5 do plano).
