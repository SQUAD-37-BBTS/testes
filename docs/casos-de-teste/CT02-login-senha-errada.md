# CT02 — Login com senha errada

| Campo | Valor |
|-------|-------|
| **ID** | CT02 |
| **Cenário** | Login com senha errada |
| **Tipo** | Negativo |
| **Spec** | [cypress/e2e/CT02-login-senha-errada.cy.js](../../cypress/e2e/CT02-login-senha-errada.cy.js) |
| **Status** | Não executado |

## Objetivo
Garantir que credenciais inválidas não abrem sessão e que o usuário recebe uma mensagem clara.

## Pré-condições
- Usuário `USUARIO` cadastrado.

## Passos
1. Acessar `/login`.
2. Informar o e-mail correto e uma senha errada.
3. Clicar em **Acessar a plataforma**.

## Resultado esperado
- `POST /auth/login` responde 401.
- Aparece o alerta "E-mail ou senha incorretos." e a tela continua em `/login`.
- O campo de senha é limpo e nenhum token é salvo.

## Observação
A API bloqueia o login por 5 minutos após 5 tentativas em 1 minuto (`RATE_LIMIT_LOGIN_MAX`).

## Resultado obtido
-
