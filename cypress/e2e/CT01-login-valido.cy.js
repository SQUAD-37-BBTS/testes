// CT01 — Login válido | Tipo: Positivo
// Tela: frontend/src/pages/Login/LoginPage.tsx · API: POST /auth/login e GET /auth/me
// Atenção: este teste usa 1 das 5 tentativas de login por minuto permitidas pela API.

describe('CT01 - Login válido', () => {
  it('autentica com credenciais válidas e abre o Dashboard', () => {
    cy.intercept('POST', '**/auth/login').as('login')
    cy.intercept('GET', '**/auth/me').as('me')

    cy.credenciais('USUARIO').then(({ email, senha }) => {
      cy.visit('/login')
      cy.contains('h2', 'Acesse sua Conta Orion').should('be.visible')

      // O botão só habilita com e-mail e senha preenchidos.
      cy.contains('button', 'Acessar a plataforma').should('be.disabled')
      cy.get('#email').type(email)
      cy.get('#senha').type(senha, { log: false })
      cy.contains('button', 'Acessar a plataforma').should('be.enabled').click()

      cy.wait('@login').its('response.statusCode').should('eq', 200)
      cy.wait('@me').then(({ response }) => {
        expect(response.statusCode).to.eq(200)
        expect(response.body.email).to.eq(email.trim().toLowerCase())

        // Redireciona para a área logada (Dashboard) e mostra o usuário no cabeçalho.
        cy.location('pathname').should('eq', '/')
        cy.get('[aria-label="Menu do usuário"]').should('contain.text', response.body.nome)
      })
    })

    // Os tokens ficam salvos para manter a sessão.
    cy.window().then((win) => {
      expect(win.localStorage.getItem('orion.access_token'), 'access token').to.be.a('string')
      expect(win.localStorage.getItem('orion.refresh_token'), 'refresh token').to.be.a('string')
    })
  })
})
