# CT07 — Perfil sem permissão tenta editar

| Campo | Valor |
|-------|-------|
| **ID** | CT07 |
| **Cenário** | Perfil sem permissão tenta editar |
| **Tipo** | Controle de acesso |
| **Spec** | [cypress/e2e/CT07-perfil-sem-permissao-editar.cy.js](../../cypress/e2e/CT07-perfil-sem-permissao-editar.cy.js) |
| **Status** | Não executado |

## Objetivo
Garantir que um usuário sem papel no ativo não consegue editá-lo, nem pela tela nem pela API.

## Pré-condições
- Ativo criado por `USUARIO` (Owner).
- `SEM_PERMISSAO` é um usuário comum, não Admin e sem papel nesse ativo (seed: `carla.mendes@orion.local`).

## Passos
1. Entrar como `SEM_PERMISSAO` e abrir o detalhe do ativo.
2. Acessar `/dominios` e `/auditoria`.
3. Chamar a API como `SEM_PERMISSAO`: `PATCH /ativos/:id`, `PUT .../contextualizacao`, `POST .../papeis`, `POST .../decisoes`, `DELETE /ativos/:id` e `GET /auditoria`.

## Resultado esperado
- O detalhe fica só para leitura: sem "Adicionar" ou "Remover" papéis, questionário desabilitado, sem "Salvar respostas", "Sugerir com IA" ou "Registrar decisão".
- Rotas de Admin redirecionam para o Dashboard, e o menu não mostra "Administração".
- A API responde 403 para todas as chamadas, e o ativo não é alterado.

## Resultado obtido
-
