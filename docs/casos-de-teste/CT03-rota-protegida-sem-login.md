# CT03 — Acesso a rota protegida sem login

| Campo | Valor |
|-------|-------|
| **ID** | CT03 |
| **Cenário** | Acesso a rota protegida sem login |
| **Tipo** | Segurança |
| **Spec** | [cypress/e2e/CT03-rota-protegida-sem-login.cy.js](../../cypress/e2e/CT03-rota-protegida-sem-login.cy.js) |
| **Status** | Não executado |

## Objetivo
Garantir que telas e endpoints protegidos não ficam acessíveis sem autenticação.

## Pré-condições
- Navegador sem sessão (localStorage limpo).

## Passos
1. Acessar diretamente `/`, `/catalogo-ativos`, `/catalogo-ativos/<id>`, `/responsaveis`, `/ajuda`, `/dominios` e `/auditoria`.
2. Repetir com um token inválido salvo no localStorage.
3. Chamar a API (`/auth/me`, `/ativos`, `/dominios`, `/pessoas`, `/dashboard`, `/auditoria`, `/catalogo/modelos`) sem token e com token adulterado.

## Resultado esperado
- Todas as telas redirecionam para `/login`. Com token inválido, o token é descartado.
- A API responde 401 para todos os endpoints protegidos.
- A rota pública `/health/live` continua respondendo 200 (controle).

## Resultado obtido
-
