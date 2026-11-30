// CT04 — Cadastro de Componente com todos os campos obrigatórios | Tipo: Positivo
// Tela: Catálogo de Ativos > "Novo Ativo" (frontend/src/pages/CatalogoAtivos/NovoAtivoDialog.tsx)
// Wizard em 3 etapas: Identificação (nome*, tipo*, domínio*) > Classificação > Responsáveis.
// API: POST /ativos -> 201. Quem cadastra vira Owner e o ativo nasce como "Rascunho".

describe('CT04 - Cadastro de Componente com todos os campos obrigatórios', () => {
  it('cadastra o ativo pelo wizard e o exibe no catálogo com o usuário como Owner', () => {
    const nome = `[E2E] CT04 Componente ${Date.now()}`

    cy.intercept('POST', '**/ativos').as('criarAtivo')
    cy.fixture('ativo').as('ativo')
    cy.usuarioAtual('USUARIO').as('usuario')

    cy.visitarComo('USUARIO', '/catalogo-ativos')
    cy.contains('h1, h2', 'Catálogo de Ativos').should('be.visible')
    cy.contains('button', 'Novo Ativo').click()

    cy.get('[role="dialog"]').within(() => {
      cy.get('@ativo').then((ativo) => {
        // Etapa 1 — Identificação
        cy.contains('Etapa 1 de 3 — Identificação')
        cy.get('#nome').type(nome)
        cy.selecionar('tipo_componente', ativo.tipo_componente)
        cy.selecionarPrimeira('dominio_id')
        cy.get('#descricao').type(ativo.descricao, { delay: 0 })
        cy.get('#objetivo').type(ativo.objetivo, { delay: 0 })
        cy.contains('button', 'Próximo').click()

        // Etapa 2 — Classificação
        cy.contains('Etapa 2 de 3 — Classificação')
        cy.selecionar('criticidade', ativo.criticidade)
        cy.selecionar('usa_cloud', ativo.usa_cloud)
        cy.contains('button', 'Próximo').click()

        // Etapa 3 — Responsáveis (opcionais)
        cy.contains('Etapa 3 de 3 — Responsáveis')
        cy.contains('Você será registrado como Owner')
        cy.contains('button', 'Salvar ativo').click()
      })
    })

    cy.wait('@criarAtivo').then(({ request, response }) => {
      expect(response.statusCode).to.eq(201)
      expect(request.body).to.include({ nome, tipo_componente: 'Modelo de ML', criticidade: 'Alta', usa_cloud: true })
      expect(request.body.dominio_id).to.be.a('string')
      expect(response.body.situacao).to.eq('Rascunho')
      cy.wrap(response.body.id).as('ativoId')
    })

    // O diálogo fecha e a lista é recarregada.
    cy.get('[role="dialog"]').should('not.exist')

    // O ativo aparece na busca do catálogo, como Rascunho e com o usuário como Owner.
    cy.get('input[placeholder="Pesquisar por nome ou descrição..."]').type(nome)
    cy.get('table tbody tr')
      .should('have.length', 1)
      .first()
      .within(() => {
        cy.contains('a', nome)
        cy.contains('Modelo de ML')
        cy.contains('Rascunho')
        cy.contains('Alta')
        cy.get('@usuario').then((u) => cy.contains(u.nome))
      })

    // O detalhe abre com os dados cadastrados.
    cy.contains('a', nome).click()
    cy.get('@ativoId').then((id) => cy.location('pathname').should('eq', `/catalogo-ativos/${id}`))
    cy.contains(nome).should('be.visible')
    cy.get('@ativo').then((ativo) => {
      cy.contains(ativo.descricao).should('be.visible')
      cy.contains(ativo.objetivo).should('be.visible')
    })
  })
})
