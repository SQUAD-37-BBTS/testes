// Comandos customizados para o Orion (frontend React + API NestJS).
//
// Perfis (credenciais em cypress.env.json):
//   USUARIO        -> usuário comum que cria os ativos e vira Owner deles
//   SEM_PERMISSAO  -> outro usuário comum, sem papel nos ativos criados pelos testes

const credenciais = (perfil) => {
  const email = Cypress.env(`${perfil}_EMAIL`)
  const senha = Cypress.env(`${perfil}_SENHA`)
  if (!email || !senha) {
    throw new Error(`Defina ${perfil}_EMAIL e ${perfil}_SENHA em cypress.env.json`)
  }
  return { email, senha }
}

const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

/** Credenciais do perfil, para os testes que fazem login pela tela. */
Cypress.Commands.add('credenciais', (perfil = 'USUARIO') => cy.wrap(credenciais(perfil), { log: false }))

/** Tokens do perfil (login na API feito uma vez por execução; ver cypress.config.js). */
Cypress.Commands.add('tokens', (perfil = 'USUARIO') =>
  cy.task('obterTokens', credenciais(perfil), { log: false }),
)

/** Requisição autenticada à API. Não falha em status 4xx/5xx: a spec valida. */
Cypress.Commands.add('api', (perfil, method, url, body) =>
  cy.tokens(perfil).then(({ access_token }) =>
    cy.request({
      method,
      url: `${Cypress.env('API_URL')}${url}`,
      body,
      headers: { Authorization: `Bearer ${access_token}` },
      failOnStatusCode: false,
    }),
  ),
)

/** Requisição à API sem autenticação (ou com cabeçalhos informados). */
Cypress.Commands.add('apiAnonima', (method, url, headers = {}) =>
  cy.request({
    method,
    url: `${Cypress.env('API_URL')}${url}`,
    headers,
    failOnStatusCode: false,
  }),
)

/** Abre uma rota já autenticado, gravando os tokens onde o app os lê (localStorage). */
Cypress.Commands.add('visitarComo', (perfil, rota) =>
  cy.tokens(perfil).then(({ access_token, refresh_token }) =>
    cy.visit(rota, {
      onBeforeLoad(win) {
        win.localStorage.setItem('orion.access_token', access_token)
        win.localStorage.setItem('orion.refresh_token', refresh_token)
      },
    }),
  ),
)

/** Dados da pessoa autenticada (GET /auth/me). */
Cypress.Commands.add('usuarioAtual', (perfil = 'USUARIO') =>
  cy.api(perfil, 'GET', '/auth/me').its('body'),
)

/**
 * Cria um ativo pela API no primeiro domínio cadastrado.
 * Quem cria vira Owner do ativo, e o ativo nasce como Rascunho.
 */
Cypress.Commands.add('criarAtivoViaApi', (perfil = 'USUARIO', dados = {}) =>
  cy
    .api(perfil, 'GET', '/dominios?limite=1')
    .then(({ body }) => {
      expect(body.dados, 'há ao menos um domínio cadastrado').to.have.length.greaterThan(0)
      return cy.api(perfil, 'POST', '/ativos', {
        nome: `[E2E] Ativo ${Date.now()}`,
        tipo_componente: 'Modelo de ML',
        dominio_id: body.dados[0].id,
        descricao:
          'Modelo de machine learning que classifica solicitações de clientes por assunto e prioridade.',
        ...dados,
      })
    })
    .then((resposta) => {
      expect(resposta.status, 'ativo criado').to.eq(201)
      return resposta.body
    }),
)

/**
 * Opções visíveis do SelectField aberto.
 * O Base UI renderiza a lista em um portal no <body>, fora do [role="dialog"]: buscar a partir
 * do body faz a busca funcionar também dentro de .within(). Listas de selects já fechados
 * continuam no DOM (ocultas), por isso só as opções visíveis contam.
 */
const opcoesVisiveis = () =>
  cy.document({ log: false }).its('body', { log: false }).find('[role="option"]:visible')

/** Seleciona uma opção em um SelectField do app (Base UI: não é um <select> nativo). */
Cypress.Commands.add('selecionar', (id, opcao) => {
  const texto = new RegExp(`^\\s*${escaparRegex(opcao)}\\s*$`)
  cy.get(`#${id}`).click()
  opcoesVisiveis()
    .filter((_, el) => texto.test(el.textContent))
    .should('have.length', 1)
    .click()
  cy.get(`#${id}`).should('contain.text', opcao)
})

/** Seleciona a primeira opção disponível de um SelectField. */
Cypress.Commands.add('selecionarPrimeira', (id) => {
  cy.get(`#${id}`).click()
  opcoesVisiveis().first().click()
  cy.get(`#${id}`).should('not.contain.text', 'Selecione')
})
