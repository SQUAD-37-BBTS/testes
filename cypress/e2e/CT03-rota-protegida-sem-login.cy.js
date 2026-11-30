// CT03 — Acesso a rota protegida sem login | Tipo: Segurança
// Frontend: frontend/src/components/auth/ProtectedRoute.tsx (redireciona anônimo para /login)
// Backend: JwtAuthGuard global (toda rota não marcada como @Public exige Bearer token)

const UUID_QUALQUER = '00000000-0000-4000-8000-000000000000'

const rotasProtegidas = [
  '/',
  '/catalogo-ativos',
  `/catalogo-ativos/${UUID_QUALQUER}`,
  '/responsaveis',
  '/ajuda',
  '/dominios',
  '/auditoria',
]

const endpointsProtegidos = [
  '/auth/me',
  '/ativos',
  `/ativos/${UUID_QUALQUER}`,
  '/dominios',
  '/pessoas',
  '/dashboard',
  '/auditoria',
  '/catalogo/modelos',
]

describe('CT03 - Acesso a rota protegida sem login', () => {
  context('Frontend: rotas da aplicação', () => {
    rotasProtegidas.forEach((rota) => {
      it(`redireciona ${rota} para /login quando não há sessão`, () => {
        cy.visit(rota)
        cy.location('pathname').should('eq', '/login')
        cy.contains('h2', 'Acesse sua Conta Orion').should('be.visible')
      })
    })

    it('redireciona para /login quando o token salvo é inválido', () => {
      cy.visit('/catalogo-ativos', {
        onBeforeLoad(win) {
          win.localStorage.setItem('orion.access_token', 'token-invalido')
          win.localStorage.setItem('orion.refresh_token', 'refresh-invalido')
        },
      })
      cy.location('pathname').should('eq', '/login')
      cy.window().its('localStorage').invoke('getItem', 'orion.access_token').should('be.null')
    })
  })

  context('Backend: endpoints da API', () => {
    endpointsProtegidos.forEach((endpoint) => {
      it(`GET ${endpoint} sem token responde 401`, () => {
        cy.apiAnonima('GET', endpoint).its('status').should('eq', 401)
      })
    })

    it('GET /ativos com token adulterado responde 401', () => {
      cy.apiAnonima('GET', '/ativos', { Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.e30.assinatura-falsa' })
        .its('status')
        .should('eq', 401)
    })

    it('rotas públicas continuam acessíveis (controle: /health/live)', () => {
      cy.apiAnonima('GET', '/health/live').its('status').should('eq', 200)
    })
  })
})
