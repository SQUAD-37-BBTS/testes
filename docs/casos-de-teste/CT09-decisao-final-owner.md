# CT09 — Registrar a decisão final como Owner

| Campo | Valor |
|-------|-------|
| **ID** | CT09 |
| **Cenário** | Registrar a decisão final como Owner |
| **Tipo** | Positivo |
| **Spec** | [cypress/e2e/CT09-decisao-final-owner.cy.js](../../cypress/e2e/CT09-decisao-final-owner.cy.js) |
| **Status** | Não executado |

## Objetivo
Garantir que o Owner registra a decisão de governança e que a aprovação inventaria o ativo.

## Pré-condições
- Ativo em Rascunho criado por `USUARIO` (Owner), com o questionário de avaliação preenchido ([fixture](../../cypress/fixtures/contextualizacao.json)).

## Passos
1. No detalhe do ativo, em **Decisões de governança**, escolher Tipo "Aprovação inicial" e Resultado "Aprovado".
2. Preencher a justificativa e clicar em **Registrar decisão**.

## Resultado esperado
- O botão só habilita com tipo, resultado e justificativa preenchidos.
- Aparece o aviso de que o ativo passará de Rascunho para Inventariado.
- `POST /ativos/:id/decisoes` responde 201 com o Owner como responsável.
- O histórico mostra resultado, tipo, nome do Owner e justificativa, e o ativo passa a "Inventariado".
- Aprovar sem questionário responde 409 com "Preencha o questionário de avaliação antes de aprovar o ativo".
- "Adequação solicitada" é registrada sem exigir avaliação e o ativo continua em Rascunho.
- Justificativa em branco é recusada (400).

## Observação
As decisões são imutáveis: os ativos usados aqui não podem ser excluídos depois.

## Resultado obtido
-
