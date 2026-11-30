# CT10 — Responsividade (viewport mobile, PWA)

| Campo | Valor |
|-------|-------|
| **ID** | CT10 |
| **Cenário** | Responsividade (viewport mobile, PWA) |
| **Tipo** | Usabilidade |
| **Spec** | [cypress/e2e/CT10-responsividade-mobile-pwa.cy.js](../../cypress/e2e/CT10-responsividade-mobile-pwa.cy.js) |
| **Status** | Não executado |

## Objetivo
Garantir que o Orion funciona em celular e tablet e verificar os requisitos de PWA.

## Pré-condições
- Usuário `USUARIO` cadastrado.

## Passos
1. Nas resoluções 375x667, 360x760 e 768x1024, abrir o login, o catálogo e o diálogo "Novo Ativo".
2. Em celular, abrir o menu pelo botão do cabeçalho e navegar até o Catálogo.
3. Verificar meta viewport, Web App Manifest e service worker.

## Resultado esperado
- Nenhuma tela tem rolagem horizontal da página (a tabela rola dentro do próprio contêiner).
- O diálogo cabe na largura da tela.
- Abaixo de 768 px, o menu lateral vira uma gaveta. Em 768 px, ele fica visível.
- O app declara um manifest válido (name, start_url, display, icons) e registra um service worker.

## Evidências
Prints por resolução em `evidencias/screenshots/CT10-responsividade-mobile-pwa.cy.js/`.

## Observação
Na versão analisada do frontend, não há manifest nem service worker, então os testes de PWA devem falhar até isso ser implementado.

## Resultado obtido
-
