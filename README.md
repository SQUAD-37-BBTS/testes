# testes

Testes E2E do **Orion – BBTS** (inventário e governança de ativos de IA), automatizados com [Cypress](https://www.cypress.io/).

Sistema sob teste (organização SQUAD-37-BBTS):
- [frontend](https://github.com/SQUAD-37-BBTS/frontend): React + Vite, publicado em https://orion.treifit.com.br
- [backend](https://github.com/SQUAD-37-BBTS/backend): NestJS + Prisma/PostgreSQL, publicado em https://api.treifit.com.br

## Estrutura

```
.
├── cypress/
│   ├── e2e/               # Uma spec por caso de teste (CTxx-*.cy.js)
│   ├── fixtures/          # ativo, contextualizacao (questionário), sugestao-ia (resposta simulada da IA)
│   └── support/
│       ├── commands.js    # cy.visitarComo, cy.api, cy.criarAtivoViaApi, cy.selecionar...
│       └── e2e.js
├── docs/casos-de-teste/   # Roteiro de cada caso (CTxx-*.md)
├── cypress.config.js
├── cypress.env.example.json
└── package.json
```

## Como executar

Por padrão, os testes rodam contra o ambiente publicado: frontend `https://orion.treifit.com.br` e API `https://api.treifit.com.br` (ver `cypress.config.js`).

1. Garanta que os usuários de teste existem nesse ambiente (ver "Usuários" abaixo).
2. Neste repositório:
   ```
   npm install
   cp cypress.env.example.json cypress.env.json   # preencha as senhas (SEED_SENHA)
   npm run cy:open     # interativo
   npm run cy:run      # headless, todos os casos
   ```
3. Para rodar localmente: `CYPRESS_BASE_URL=http://localhost:5173 CYPRESS_API_URL=http://localhost:3000 npm run cy:run`.

> **Atenção:** os testes criam ativos (prefixo `[E2E]`) e registram decisões, que são imutáveis e não podem ser apagadas. Use um ambiente de teste ou homologação.

### Usuários (cypress.env.json)

| Perfil | Papel | Sugestão (seed) |
|--------|-------|-----------------|
| `USUARIO` | Usuário comum que cria os ativos e vira Owner deles | `bruno.lima@orion.local` |
| `SEM_PERMISSAO` | Outro usuário comum, sem papel nos ativos criados (CT07) | `carla.mendes@orion.local` |

Nenhum dos dois pode ser Admin, porque o Admin passa por todas as regras de permissão.

### Limite de login da API

O backend aceita **5 logins por minuto** por IP e bloqueia por 5 minutos ao estourar. Por isso:
- os testes fazem login pela API **uma vez por usuário por execução** e reaproveitam os tokens (`cypress.config.js`);
- uma execução completa usa 4 logins (CT01, CT02, `USUARIO`, `SEM_PERMISSAO`);
- espere 1 minuto entre execuções completas, ou configure o backend de teste com `RATE_LIMIT_LOGIN_MAX` maior;
- o limite vale por IP: várias pessoas rodando os testes na mesma rede ao mesmo tempo dividem as mesmas 5 tentativas.

### Dados criados

Os ativos criados pelos testes têm o prefixo **`[E2E]`** no nome.

## Casos de teste

| ID | Cenário | Tipo | Spec | Roteiro |
|----|---------|------|------|---------|
| CT01 | Login válido | Positivo | [spec](cypress/e2e/CT01-login-valido.cy.js) | [roteiro](docs/casos-de-teste/CT01-login-valido.md) |
| CT02 | Login com senha errada | Negativo | [spec](cypress/e2e/CT02-login-senha-errada.cy.js) | [roteiro](docs/casos-de-teste/CT02-login-senha-errada.md) |
| CT03 | Acesso a rota protegida sem login | Segurança | [spec](cypress/e2e/CT03-rota-protegida-sem-login.cy.js) | [roteiro](docs/casos-de-teste/CT03-rota-protegida-sem-login.md) |
| CT04 | Cadastro de Componente com todos os campos obrigatórios | Positivo | [spec](cypress/e2e/CT04-cadastro-componente-campos-obrigatorios.cy.js) | [roteiro](docs/casos-de-teste/CT04-cadastro-componente-campos-obrigatorios.md) |
| CT05 | Cadastro com campo obrigatório vazio | Negativo | [spec](cypress/e2e/CT05-cadastro-campo-obrigatorio-vazio.cy.js) | [roteiro](docs/casos-de-teste/CT05-cadastro-campo-obrigatorio-vazio.md) |
| CT06 | Busca e filtro no catálogo | Positivo | [spec](cypress/e2e/CT06-busca-filtro-catalogo.cy.js) | [roteiro](docs/casos-de-teste/CT06-busca-filtro-catalogo.md) |
| CT07 | Perfil sem permissão tenta editar | Controle de acesso | [spec](cypress/e2e/CT07-perfil-sem-permissao-editar.cy.js) | [roteiro](docs/casos-de-teste/CT07-perfil-sem-permissao-editar.md) |
| CT08 | Preencher a Avaliação e ver a sugestão de IA | Positivo | [spec](cypress/e2e/CT08-avaliacao-sugestao-ia.cy.js) | [roteiro](docs/casos-de-teste/CT08-avaliacao-sugestao-ia.md) |
| CT09 | Registrar a decisão final como Owner | Positivo | [spec](cypress/e2e/CT09-decisao-final-owner.cy.js) | [roteiro](docs/casos-de-teste/CT09-decisao-final-owner.md) |
| CT10 | Responsividade (viewport mobile, PWA) | Usabilidade | [spec](cypress/e2e/CT10-responsividade-mobile-pwa.cy.js) | [roteiro](docs/casos-de-teste/CT10-responsividade-mobile-pwa.md) |


