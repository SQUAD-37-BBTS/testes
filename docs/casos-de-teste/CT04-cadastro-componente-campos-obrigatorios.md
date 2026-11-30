# CT04 — Cadastro de Componente com todos os campos obrigatórios

| Campo | Valor |
|-------|-------|
| **ID** | CT04 |
| **Cenário** | Cadastro de Componente com todos os campos obrigatórios |
| **Tipo** | Positivo |
| **Spec** | [cypress/e2e/CT04-cadastro-componente-campos-obrigatorios.cy.js](../../cypress/e2e/CT04-cadastro-componente-campos-obrigatorios.cy.js) |
| **Status** | Não executado |

## Objetivo
Garantir que um usuário cadastra um ativo (componente) pelo wizard "Novo Ativo".

## Pré-condições
- Usuário `USUARIO` autenticado; ao menos um domínio cadastrado.

## Dados de teste
[cypress/fixtures/ativo.json](../../cypress/fixtures/ativo.json). O nome é gerado com prefixo `[E2E]` e data/hora.

## Passos
1. Em **Catálogo de Ativos**, clicar em **Novo Ativo**.
2. Etapa 1 (Identificação): preencher Nome*, Tipo de componente*, Domínio*, descrição e objetivo, depois **Próximo**.
3. Etapa 2 (Classificação): Criticidade "Alta" e Usa cloud "Sim", depois **Próximo**.
4. Etapa 3 (Responsáveis): clicar em **Salvar ativo**.
5. Pesquisar o nome no catálogo e abrir o detalhe.

## Resultado esperado
- `POST /ativos` responde 201 com `situacao = Rascunho`.
- O diálogo fecha e o ativo aparece no catálogo com tipo, criticidade, "Rascunho" e o usuário como Owner.
- O detalhe mostra descrição e objetivo cadastrados.

## Resultado obtido
-
