# CT08 — Preencher a Avaliação e ver a sugestão de IA

| Campo | Valor |
|-------|-------|
| **ID** | CT08 |
| **Cenário** | Preencher a Avaliação e ver a sugestão de IA |
| **Tipo** | Positivo |
| **Spec** | [cypress/e2e/CT08-avaliacao-sugestao-ia.cy.js](../../cypress/e2e/CT08-avaliacao-sugestao-ia.cy.js) |
| **Status** | Não executado |

## Objetivo
Garantir que o Owner preenche o questionário de avaliação com apoio da sugestão de IA, sem que a IA sobrescreva respostas do usuário.

## Pré-condições
- Ativo criado por `USUARIO` com descrição de pelo menos 30 caracteres.

## Dados de teste
Resposta simulada da IA: [cypress/fixtures/sugestao-ia.json](../../cypress/fixtures/sugestao-ia.json).

## Passos
1. No detalhe do ativo, responder "O ativo usa IA?" = Não.
2. Clicar em **Sugerir com IA**.
3. Conferir as respostas preenchidas e as justificativas marcadas "Sugerido pela IA".
4. Clicar em **Salvar respostas**.

## Resultado esperado
- Aparece "Sugestões da IA aplicadas...", a resposta do usuário é mantida e as perguntas em branco são preenchidas.
- Nada é gravado antes de salvar. Ao salvar, `origens` marca `usuario` ou `ia` para cada resposta.
- Corrigir uma sugestão faz a resposta passar a contar como do usuário.
- Com a IA fora do ar (502), aparece a orientação para preencher manualmente.
- Com a IA lenta, aparece "Pular sugestão e preencher manualmente".
- Com descrição curta, a API responde 422 com "Descrição insuficiente...".

## Observação
Para testar a IA real, use `IA_REAL=true` (o backend precisa de `GEMINI_API_KEY`).

## Resultado obtido
-
