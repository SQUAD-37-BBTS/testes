// CT10 — Responsividade (viewport mobile, PWA) | Tipo: Usabilidade
// Layout: AppLayout/AppHeader/AppSidebar. Abaixo de 768 px (hooks/use-mobile.ts) o menu
// lateral vira uma gaveta (Sheet) aberta pelo botão do cabeçalho.
//
// ATENÇÃO (PWA): na versão analisada, frontend/index.html não referencia um manifest e o
// app não registra service worker. Os testes do bloco "PWA" vão falhar até isso existir.

const dispositivos = [
  { nome: 'iphone-se2', largura: 375, altura: 667, mobile: true },
  { nome: 'samsung-s10', largura: 360, altura: 760, mobile: true },
  { nome: 'ipad-2', largura: 768, altura: 1024, mobile: false },
]

const semRolagemHorizontal = () =>
  cy.document().should((doc) => {
    expect(doc.documentElement.scrollWidth, 'largura do conteúdo').to.be.at.most(doc.documentElement.clientWidth)
  })

describe('CT10 - Responsividade (viewport mobile, PWA)', () => {
  dispositivos.forEach(({ nome, largura, altura, mobile }) => {
    context(`Viewport ${nome} (${largura}x${altura})`, () => {
      beforeEach(() => cy.viewport(largura, altura))

      it('tela de login cabe na largura e mostra o formulário', () => {
        cy.visit('/login')
        cy.get('#email').should('be.visible')
        cy.get('#senha').should('be.visible')
        cy.contains('button', 'Acessar a plataforma').should('be.visible')
        semRolagemHorizontal()
        cy.screenshot(`CT10-${nome}-login`, { capture: 'viewport' })
      })

      it('catálogo de ativos cabe na largura (a tabela rola dentro do próprio contêiner)', () => {
        cy.visitarComo('USUARIO', '/catalogo-ativos')
        cy.contains('h1', 'Catálogo de Ativos').should('be.visible')
        cy.get('table tbody tr').should('have.length.greaterThan', 0)
        cy.get('input[placeholder="Pesquisar por nome ou descrição..."]').should('be.visible')
        cy.contains('button', 'Novo Ativo').should('be.visible')
        semRolagemHorizontal()
        cy.screenshot(`CT10-${nome}-catalogo`, { capture: 'viewport' })
      })

      it('diálogo "Novo Ativo" cabe na tela', () => {
        cy.visitarComo('USUARIO', '/catalogo-ativos')
        cy.contains('button', 'Novo Ativo').click()
        cy.get('[role="dialog"]').should('be.visible').then(($d) => {
          const r = $d[0].getBoundingClientRect()
          expect(r.left, 'borda esquerda').to.be.at.least(0)
          expect(r.right, 'borda direita').to.be.at.most(largura)
        })
        // No celular o formulário rola dentro do diálogo; o botão fica abaixo da dobra.
        cy.contains('button', 'Próximo').scrollIntoView().should('be.visible')
      })

      if (mobile) {
        it('menu lateral fica oculto e abre como gaveta pelo botão do cabeçalho', () => {
          cy.visitarComo('USUARIO', '/')
          cy.get('[data-mobile="true"]').should('not.exist')

          cy.get('[data-sidebar="trigger"]').should('be.visible').click()
          cy.get('[data-mobile="true"]')
            .should('be.visible')
            .within(() => cy.contains('Catálogo de Ativos').click())

          cy.location('pathname').should('eq', '/catalogo-ativos')
          cy.contains('h1', 'Catálogo de Ativos').should('be.visible')
        })
      } else {
        it('menu lateral fica visível sem precisar abrir', () => {
          cy.visitarComo('USUARIO', '/')
          cy.get('[data-slot="sidebar"]').contains('Catálogo de Ativos').should('be.visible')
        })
      }
    })
  })

  context('PWA', () => {
    beforeEach(() => cy.visit('/login'))

    it('declara meta viewport para dispositivos móveis', () => {
      cy.get('meta[name="viewport"]').should('have.attr', 'content').and('include', 'width=device-width')
    })

    it('referencia um Web App Manifest válido', () => {
      cy.get('link[rel="manifest"]')
        .should('have.attr', 'href')
        .then((href) => cy.request(href))
        .its('body')
        .should((manifest) => {
          const m = typeof manifest === 'string' ? JSON.parse(manifest) : manifest
          expect(m).to.have.property('name')
          expect(m).to.have.property('start_url')
          expect(m.display).to.be.oneOf(['standalone', 'fullscreen', 'minimal-ui'])
          expect(m.icons, 'ícones').to.have.length.greaterThan(0)
        })
    })

    it('registra um service worker', () => {
      cy.window()
        .then((win) => win.navigator.serviceWorker.getRegistrations())
        .should('have.length.greaterThan', 0)
    })
  })
})
