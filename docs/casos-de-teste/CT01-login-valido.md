# CT01 — Login válido

| Campo | Valor |
|-------|-------|
| **ID** | CT01 |
| **Cenário** | Login válido |
| **Tipo** | Positivo |
| **Spec** | [cypress/e2e/CT01-login-valido.cy.js](../../cypress/e2e/CT01-login-valido.cy.js) |
| **Status** | Não executado |

## Objetivo
Garantir que um usuário ativo entra no Orion com e-mail e senha corretos.

## Pré-condições
- Frontend e backend no ar; usuário `USUARIO` cadastrado e ativo (seed: `bruno.lima@orion.local`).

## Passos
1. Acessar `/login`.
2. Informar o e-mail e a senha em "E-mail corporativo" e "Senha".
3. Clicar em **Acessar a plataforma**.

## Resultado esperado
- `POST /auth/login` responde 200 e `GET /auth/me` devolve o usuário.
- O app abre o Dashboard (`/`) e mostra o nome do usuário no cabeçalho.
- `orion.access_token` e `orion.refresh_token` ficam salvos no localStorage.
- O botão fica desabilitado enquanto e-mail ou senha estiverem vazios.

## Resultado obtido
-
