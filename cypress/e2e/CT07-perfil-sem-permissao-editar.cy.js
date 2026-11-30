// CT07 — Perfil sem permissão tenta editar | Tipo: Controle de acesso
// Regras (backend/src/ativos/ativo-permissoes.ts + services):
//   - editar ativo e questionário: Owner ou Responsável Técnico (ou Admin)
//   - papéis e decisões: somente Owner (ou Admin)
//   - rotas /dominios e /auditoria: somente Admin
// Tela: AtivoDetalhePage.tsx esconde/desabilita os controles para quem não tem papel no ativo.
// Pré-condição: SEM_PERMISSAO é um usuário comum (não Admin) sem papel no ativo criado aqui.

const desabilitado = ($el) =>
  expect($el.is(':disabled') || $el.attr('data-disabled') !== undefined, 'campo desabilitado').to.be.true

describe('CT07 - Perfil sem permissão tenta editar', () => {
  let ativo

  before(() => {
    cy.usuarioAtual('SEM_PERMISSAO').its('papel_sistema').should('eq', 'Usuario')
    cy.criarAtivoViaApi('USUARIO', { nome: `[E2E] CT07 Permissão ${Date.now()}` }).then((a) => {
      ativo = a
    })
  })

  context('Frontend: detalhe do ativo', () => {
    beforeEach(() => {
      cy.visitarComo('SEM_PERMISSAO', `/catalogo-ativos/${ativo.id}`)
      cy.contains('h1', ativo.nome).should('be.visible')
    })

    it('mostra o ativo apenas para leitura', () => {
      cy.contains('Apenas o Owner ou o Responsável Técnico do ativo podem editar o questionário.')
      cy.contains('Apenas o Owner do ativo (ou um Admin) registra decisões.')
    })

    it('não oferece controles de edição de papéis', () => {
      cy.contains('Papéis e responsáveis')
        .closest('[data-slot="card"]')
        .within(() => {
          cy.contains('button', 'Adicionar').should('not.exist')
          cy.get('button[aria-label^="Remover"]').should('not.exist')
        })
    })

    it('mantém o questionário desabilitado e sem botões de salvar ou sugerir', () => {
      ;['usa_ia', 'usa_dados_pessoais', 'supervisao_humana'].forEach((id) => {
        cy.get(`#${id}`).should(desabilitado)
      })
      cy.contains('button', 'Salvar respostas').should('not.exist')
      cy.contains('button', 'Sugerir com IA').should('not.exist')
    })

    it('não exibe o formulário de decisão', () => {
      cy.get('#tipo_decisao').should('not.exist')
      cy.contains('button', 'Registrar decisão').should('not.exist')
    })
  })

  context('Frontend: rotas de administração', () => {
    ;['/dominios', '/auditoria'].forEach((rota) => {
      it(`redireciona ${rota} para o Dashboard`, () => {
        cy.visitarComo('SEM_PERMISSAO', rota)
        cy.location('pathname').should('eq', '/')
      })
    })

    it('não mostra o grupo "Administração" no menu', () => {
      cy.visitarComo('SEM_PERMISSAO', '/')
      cy.get('[data-slot="sidebar"]').within(() => {
        cy.contains('Plataforma').should('be.visible')
        cy.contains('Administração').should('not.exist')
        cy.contains('Domínios').should('not.exist')
        cy.contains('Auditoria').should('not.exist')
      })
    })
  })

  context('Backend: a API recusa a edição com 403', () => {
    it('PATCH /ativos/:id', () => {
      cy.api('SEM_PERMISSAO', 'PATCH', `/ativos/${ativo.id}`, { nome: 'Nome alterado indevidamente' }).then((r) => {
        expect(r.status).to.eq(403)
        expect(r.body.message).to.eq('Requer o papel Owner ou Responsavel_Tecnico neste ativo')
      })
      // O ativo continua com o nome original.
      cy.api('USUARIO', 'GET', `/ativos/${ativo.id}`).its('body.nome').should('eq', ativo.nome)
    })

    it('PUT /ativos/:id/contextualizacao', () => {
      cy.api('SEM_PERMISSAO', 'PUT', `/ativos/${ativo.id}/contextualizacao`, { respostas: { usa_ia: true } })
        .its('status')
        .should('eq', 403)
    })

    it('POST /ativos/:id/papeis (tentar se tornar Owner)', () => {
      cy.usuarioAtual('SEM_PERMISSAO').then((u) => {
        cy.api('SEM_PERMISSAO', 'POST', `/ativos/${ativo.id}/papeis`, { pessoa_id: u.id, tipo_papel: 'Owner' })
          .its('status')
          .should('eq', 403)
      })
    })

    it('POST /ativos/:id/decisoes', () => {
      cy.api('SEM_PERMISSAO', 'POST', `/ativos/${ativo.id}/decisoes`, {
        tipo_decisao: 'Aprovacao_Inicial',
        resultado_decisao: 'Rejeitado',
        justificativa: 'Tentativa sem permissão',
      }).then((r) => {
        expect(r.status).to.eq(403)
        expect(r.body.message).to.eq('Requer o papel Owner neste ativo')
      })
    })

    it('DELETE /ativos/:id (exclusivo de Admin)', () => {
      cy.api('SEM_PERMISSAO', 'DELETE', `/ativos/${ativo.id}`).its('status').should('eq', 403)
    })

    it('GET /auditoria (exclusivo de Admin)', () => {
      cy.api('SEM_PERMISSAO', 'GET', '/auditoria').its('status').should('eq', 403)
    })
  })
})
