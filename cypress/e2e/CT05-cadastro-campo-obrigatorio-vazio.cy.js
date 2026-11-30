// CT05 — Cadastro com campo obrigatório vazio | Tipo: Negativo
// Tela: NovoAtivoDialog.tsx — a etapa 1 exige nome, tipo de componente e domínio.
// API: CriarAtivoDto (class-validator) recusa o corpo incompleto com 400.

const MENSAGEM = 'Informe nome, tipo e domínio para continuar.'

describe('CT05 - Cadastro com campo obrigatório vazio', () => {
  context('Frontend: validação do wizard', () => {
    beforeEach(() => {
      cy.intercept('POST', '**/ativos', cy.spy().as('criarAtivo'))
      cy.visitarComo('USUARIO', '/catalogo-ativos')
      cy.contains('button', 'Novo Ativo').click()
      cy.get('[role="dialog"]').should('be.visible')
    })

    const deveBloquear = () => {
      cy.contains('button', 'Próximo').click()
      cy.get('[role="dialog"] [role="alert"]').should('have.text', MENSAGEM)
      cy.contains('Etapa 1 de 3 — Identificação')
      cy.get('@criarAtivo').should('not.have.been.called')
    }

    it('bloqueia o avanço com o nome vazio', () => {
      cy.selecionar('tipo_componente', 'Modelo de ML')
      cy.selecionarPrimeira('dominio_id')
      deveBloquear()
    })

    it('bloqueia o avanço com o nome contendo apenas espaços', () => {
      cy.get('#nome').type('     ')
      cy.selecionar('tipo_componente', 'Modelo de ML')
      cy.selecionarPrimeira('dominio_id')
      deveBloquear()
    })

    it('bloqueia o avanço sem o tipo de componente', () => {
      cy.get('#nome').type('[E2E] CT05 sem tipo')
      cy.selecionarPrimeira('dominio_id')
      deveBloquear()
    })

    it('bloqueia o avanço sem o domínio', () => {
      cy.get('#nome').type('[E2E] CT05 sem domínio')
      cy.selecionar('tipo_componente', 'Modelo de ML')
      deveBloquear()
    })

    it('marca os campos obrigatórios com asterisco', () => {
      ;['nome', 'tipo_componente', 'dominio_id'].forEach((id) => {
        cy.get(`label[for="${id}"]`).should('contain.text', '*')
      })
    })
  })

  context('Backend: validação da API', () => {
    let dominioId

    before(() => {
      cy.api('USUARIO', 'GET', '/dominios?limite=1').then(({ body }) => {
        dominioId = body.dados[0].id
      })
    })

    it('POST /ativos sem nome responde 400', () => {
      cy.api('USUARIO', 'POST', '/ativos', { tipo_componente: 'Modelo de ML', dominio_id: dominioId })
        .its('status')
        .should('eq', 400)
    })

    it('POST /ativos sem tipo_componente responde 400', () => {
      cy.api('USUARIO', 'POST', '/ativos', { nome: '[E2E] CT05 API', dominio_id: dominioId })
        .its('status')
        .should('eq', 400)
    })

    it('POST /ativos sem dominio_id responde 400', () => {
      cy.api('USUARIO', 'POST', '/ativos', { nome: '[E2E] CT05 API', tipo_componente: 'Modelo de ML' })
        .its('status')
        .should('eq', 400)
    })
  })
})
