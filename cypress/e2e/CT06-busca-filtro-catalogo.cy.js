// CT06 — Busca e filtro no catálogo | Tipo: Positivo
// Tela: CatalogoAtivosPage.tsx — campo "Pesquisar por nome ou descrição..." (busca no servidor, debounce 300 ms).
// A tela não tem controles de filtro: os filtros (situacao, dominio_id, criticidade, usa_cloud)
// existem apenas na API (GET /ativos) e são validados no bloco "Backend".

const BUSCA = 'input[placeholder="Pesquisar por nome ou descrição..."]'

describe('CT06 - Busca e filtro no catálogo', () => {
  const marcador = `ct06${Date.now()}`
  const nome = `[E2E] CT06 Catálogo ${marcador}`
  const descricao = `Ativo para validar a busca por descrição. Código ${marcador}-desc.`

  before(() => {
    cy.criarAtivoViaApi('USUARIO', { nome, descricao, criticidade: 'Baixa' }).then((ativo) => {
      Cypress.env('CT06_ATIVO', ativo)
    })
  })

  context('Frontend: busca', () => {
    beforeEach(() => {
      cy.intercept('GET', '**/ativos?*').as('listar')
      cy.visitarComo('USUARIO', '/catalogo-ativos')
      cy.wait('@listar')
    })

    it('encontra o ativo pelo nome', () => {
      cy.get(BUSCA).type(marcador)
      cy.wait('@listar').its('request.query.busca').should('eq', marcador)
      cy.get('table tbody tr').should('have.length', 1).and('contain.text', nome)
      cy.contains('Total:').find('strong').should('have.text', '1')
    })

    it('a busca não diferencia maiúsculas de minúsculas', () => {
      cy.get(BUSCA).type(marcador.toUpperCase())
      cy.get('table tbody tr').should('have.length', 1).and('contain.text', nome)
    })

    it('encontra o ativo por um trecho da descrição', () => {
      cy.get(BUSCA).type(`${marcador}-desc`)
      cy.get('table tbody tr').should('have.length', 1).and('contain.text', nome)
    })

    it('exibe estado vazio quando nada corresponde ao termo', () => {
      cy.get(BUSCA).type(`inexistente-${marcador}`)
      cy.contains('Nenhum ativo encontrado').should('be.visible')
      cy.contains('Tente ajustar os termos da pesquisa.').should('be.visible')
      cy.get('table tbody').should('not.exist')
    })

    it('limpar a busca volta a listar todos os ativos', () => {
      cy.get(BUSCA).type(marcador)
      cy.get('table tbody tr').should('have.length', 1)
      cy.get(BUSCA).clear()
      cy.get('table tbody tr').should('have.length.greaterThan', 1)
    })
  })

  context('Backend: filtros de GET /ativos', () => {
    const todos = (body, campo, valor) =>
      body.dados.forEach((a) => expect(a[campo], `${a.nome}.${campo}`).to.eq(valor))

    it('filtra por situação', () => {
      ;['Rascunho', 'Inventariado', 'Descontinuado'].forEach((situacao) => {
        cy.api('USUARIO', 'GET', `/ativos?situacao=${situacao}&limite=100`).then(({ status, body }) => {
          expect(status).to.eq(200)
          todos(body, 'situacao', situacao)
        })
      })
    })

    it('filtra por domínio', () => {
      const ativo = Cypress.env('CT06_ATIVO')
      cy.api('USUARIO', 'GET', `/ativos?dominio_id=${ativo.dominio_id}&limite=100`).then(({ status, body }) => {
        expect(status).to.eq(200)
        body.dados.forEach((a) => expect(a.dominio.id).to.eq(ativo.dominio_id))
        expect(body.dados.map((a) => a.id)).to.include(ativo.id)
      })
    })

    it('filtra por criticidade combinada com a busca', () => {
      cy.api('USUARIO', 'GET', `/ativos?criticidade=Baixa&busca=${marcador}`).then(({ body }) => {
        expect(body.total).to.eq(1)
        expect(body.dados[0].nome).to.eq(nome)
      })
      cy.api('USUARIO', 'GET', `/ativos?criticidade=Alta&busca=${marcador}`).its('body.total').should('eq', 0)
    })

    it('recusa valor de filtro inválido com 400', () => {
      cy.api('USUARIO', 'GET', '/ativos?situacao=Invalida').its('status').should('eq', 400)
    })
  })
})
