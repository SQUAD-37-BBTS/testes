// CT02 — Login com senha errada | Tipo: Negativo
// Tela: frontend/src/pages/Login/LoginPage.tsx · API: POST /auth/login -> 401
// Atenção: este teste usa 1 das 5 tentativas de login por minuto permitidas pela API.

describe('CT02 - Login com senha errada', () => {
  it('exibe "E-mail ou senha incorretos." e permanece no login sem criar sessão', () => {
    cy.intercept('POST', '**/auth/login').as('login')

    cy.credenciais('USUARIO').then(({ email }) => {
      cy.visit('/login')
      cy.get('#email').type(email)
      cy.get('#senha').type('senha-incorreta-123', { log: false })
      cy.contains('button', 'Acessar a plataforma').click()
    })

    cy.wait('@login').its('response.statusCode').should('eq', 401)

    cy.get('[role="alert"]').should('be.visible').and('have.text', 'E-mail ou senha incorretos.')
    cy.location('pathname').should('eq', '/login')

    // A senha é apagada e o botão volta a ficar desabilitado.
    cy.get('#senha').should('have.value', '')
    cy.contains('button', 'Acessar a plataforma').should('be.disabled')

    cy.window().then((win) => {
      expect(win.localStorage.getItem('orion.access_token'), 'nenhum token salvo').to.be.null
    })
  })
})
