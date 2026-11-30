// CT09 — Registrar a decisão final como Owner | Tipo: Positivo
// Tela: detalhe do ativo > "Decisões de governança" (detalhe/DecisoesCard.tsx)
// API: POST /ativos/:id/decisoes -> 201 (somente Owner ou Admin; histórico imutável)
// Regra: aprovar (Aprovado / Risco aceito) um ativo em Rascunho exige o questionário
// preenchido e muda a situação para "Inventariado".

describe('CT09 - Registrar a decisão final como Owner', () => {
  let ativo
  let usuario

  before(() => {
    cy.usuarioAtual('USUARIO').then((u) => {
      usuario = u
    })
  })

  beforeEach(() => {
    cy.criarAtivoViaApi('USUARIO', { nome: `[E2E] CT09 Decisão ${Date.now()}` }).then((a) => {
      ativo = a
    })
  })

  it('aprova o ativo avaliado, registra no histórico e o torna Inventariado', () => {
    const justificativa = `Aprovado pelo Owner no teste E2E ${Date.now()}`

    // Pré-condição: avaliação preenchida (CT08).
    cy.fixture('contextualizacao').then((ctx) => {
      cy.api('USUARIO', 'PUT', `/ativos/${ativo.id}/contextualizacao`, ctx).its('status').should('eq', 200)
    })

    cy.intercept('POST', `**/ativos/${ativo.id}/decisoes`).as('registrar')
    cy.visitarComo('USUARIO', `/catalogo-ativos/${ativo.id}`)
    cy.contains('h1', ativo.nome)
    cy.contains('Rascunho')
    cy.contains('Nenhuma decisão registrada.')

    // O botão só habilita com tipo, resultado e justificativa.
    cy.contains('button', 'Registrar decisão').should('be.disabled')
    cy.selecionar('tipo_decisao', 'Aprovação inicial')
    cy.selecionar('resultado_decisao', 'Aprovado')
    cy.contains('Ao registrar, o ativo passará de Rascunho para Inventariado.')
    cy.contains('button', 'Registrar decisão').should('be.disabled')
    cy.get('#justificativa').type(justificativa)
    cy.contains('button', 'Registrar decisão').should('be.enabled').click()

    cy.wait('@registrar').then(({ request, response }) => {
      expect(response.statusCode).to.eq(201)
      expect(request.body).to.deep.eq({
        tipo_decisao: 'Aprovacao_Inicial',
        resultado_decisao: 'Aprovado',
        justificativa,
      })
      expect(response.body.responsavel_id).to.eq(usuario.id)
    })

    // Histórico: resultado, tipo, responsável e justificativa.
    cy.contains('Decisões de governança')
      .closest('[data-slot="card"]')
      .find('ul li')
      .should('have.length', 1)
      .first()
      .should('contain.text', 'Aprovado')
      .and('contain.text', 'Aprovação inicial')
      .and('contain.text', usuario.nome)
      .and('contain.text', justificativa)

    // O formulário é limpo e o ativo passa a Inventariado.
    cy.get('#justificativa').should('have.value', '')
    cy.contains('Inventariado').should('be.visible')
    cy.api('USUARIO', 'GET', `/ativos/${ativo.id}`).its('body.situacao').should('eq', 'Inventariado')
  })

  it('impede aprovar um ativo sem avaliação preenchida', () => {
    cy.intercept('POST', `**/ativos/${ativo.id}/decisoes`).as('registrar')
    cy.visitarComo('USUARIO', `/catalogo-ativos/${ativo.id}`)

    cy.selecionar('tipo_decisao', 'Aprovação inicial')
    cy.selecionar('resultado_decisao', 'Aprovado')
    cy.get('#justificativa').type('Tentativa de aprovar sem questionário')
    cy.contains('button', 'Registrar decisão').click()

    cy.wait('@registrar').its('response.statusCode').should('eq', 409)
    cy.contains('Preencha o questionário de avaliação antes de aprovar o ativo').should('be.visible')
    cy.contains('Nenhuma decisão registrada.')
    cy.contains('Rascunho')
  })

  it('registra decisão de adequação sem exigir avaliação e mantém o ativo em Rascunho', () => {
    cy.intercept('POST', `**/ativos/${ativo.id}/decisoes`).as('registrar')
    cy.visitarComo('USUARIO', `/catalogo-ativos/${ativo.id}`)

    cy.selecionar('tipo_decisao', 'Reavaliação')
    cy.selecionar('resultado_decisao', 'Adequação solicitada')
    cy.contains('Ao registrar, o ativo passará').should('not.exist')
    cy.get('#justificativa').type('Ajustar a descrição antes da aprovação')
    cy.contains('button', 'Registrar decisão').click()

    cy.wait('@registrar').its('response.statusCode').should('eq', 201)
    cy.contains('li', 'Adequação solicitada').should('contain.text', 'Reavaliação')
    cy.api('USUARIO', 'GET', `/ativos/${ativo.id}`).its('body.situacao').should('eq', 'Rascunho')
  })

  it('a API recusa justificativa em branco', () => {
    cy.api('USUARIO', 'POST', `/ativos/${ativo.id}/decisoes`, {
      tipo_decisao: 'Reavaliacao',
      resultado_decisao: 'Rejeitado',
      justificativa: '   ',
    })
      .its('status')
      .should('eq', 400)
  })
})
