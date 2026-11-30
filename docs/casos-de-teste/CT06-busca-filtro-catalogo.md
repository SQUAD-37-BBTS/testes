# CT06 — Busca e filtro no catálogo

| Campo | Valor |
|-------|-------|
| **ID** | CT06 |
| **Cenário** | Busca e filtro no catálogo |
| **Tipo** | Positivo |
| **Spec** | [cypress/e2e/CT06-busca-filtro-catalogo.cy.js](../../cypress/e2e/CT06-busca-filtro-catalogo.cy.js) |
| **Status** | Não executado |

## Objetivo
Garantir que a busca do catálogo encontra ativos por nome ou descrição e que os filtros da API funcionam.

## Pré-condições
- Usuário `USUARIO` autenticado. O teste cria um ativo com um código único no nome e na descrição.

## Passos
1. No catálogo, digitar no campo "Pesquisar por nome ou descrição..." o código do nome, o mesmo código em maiúsculas, um trecho da descrição e um termo inexistente.
2. Limpar a busca.
3. Chamar `GET /ativos` com os filtros `situacao`, `dominio_id` e `criticidade`, e com um valor inválido.

## Resultado esperado
- A busca retorna só o ativo esperado (sem diferenciar maiúsculas) e "Total: 1".
- Um termo inexistente mostra "Nenhum ativo encontrado".
- Limpar a busca volta a listar todos.
- Os filtros da API retornam apenas registros que correspondem a eles, e um valor inválido responde 400.

## Observação
A tela do catálogo não tem controles de filtro, só a busca. Os filtros existem apenas na API.

## Resultado obtido
-
