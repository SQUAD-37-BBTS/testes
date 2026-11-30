# CT05 — Cadastro com campo obrigatório vazio

| Campo | Valor |
|-------|-------|
| **ID** | CT05 |
| **Cenário** | Cadastro com campo obrigatório vazio |
| **Tipo** | Negativo |
| **Spec** | [cypress/e2e/CT05-cadastro-campo-obrigatorio-vazio.cy.js](../../cypress/e2e/CT05-cadastro-campo-obrigatorio-vazio.cy.js) |
| **Status** | Não executado |

## Objetivo
Garantir que o ativo não é cadastrado sem nome, tipo de componente ou domínio.

## Pré-condições
- Usuário `USUARIO` autenticado.

## Passos
1. Abrir **Novo Ativo**.
2. Deixar um dos campos obrigatórios vazio (nome vazio, nome só com espaços, sem tipo ou sem domínio) e clicar em **Próximo**.
3. Enviar `POST /ativos` sem cada um dos campos obrigatórios.

## Resultado esperado
- Aparece "Informe nome, tipo e domínio para continuar.", o wizard fica na Etapa 1 e nenhum `POST /ativos` é enviado.
- Os rótulos dos campos obrigatórios têm asterisco.
- A API responde 400 para cada corpo incompleto.

## Resultado obtido
-
