const { defineConfig } = require('cypress')

// A API limita o login a 5 tentativas/min por IP (RATE_LIMIT_LOGIN_MAX) e bloqueia
// por 5 min ao estourar. Por isso os tokens de cada usuário são obtidos uma única
// vez por execução e reaproveitados por todas as specs.
const tokensPorEmail = new Map()

module.exports = defineConfig({
  e2e: {
    // Frontend do Orion (as specs acessam /login a partir daqui). Sobrescreva com CYPRESS_BASE_URL.
    baseUrl: 'https://orion.treifit.com.br',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1366,
    viewportHeight: 768,
    video: true,
    // Evidências (vídeo por spec e prints) ficam versionáveis em evidencias/.
    videosFolder: 'evidencias/videos',
    screenshotsFolder: 'evidencias/screenshots',
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 10000,
    // Cada retentativa gastaria logins do limite da API.
    retries: 0,
    env: {
      // Backend (NestJS) usado pelo frontend acima (VITE_API_URL do build publicado).
      // Sobrescreva com CYPRESS_API_URL.
      API_URL: 'https://api.treifit.com.br',
    },
    setupNodeEvents(on, config) {
      on('task', {
        async obterTokens({ email, senha }) {
          if (tokensPorEmail.has(email)) return tokensPorEmail.get(email)

          const resposta = await fetch(`${config.env.API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, senha }),
          })
          if (!resposta.ok) {
            throw new Error(`Login de ${email} na API falhou: HTTP ${resposta.status}`)
          }
          const tokens = await resposta.json()
          tokensPorEmail.set(email, tokens)
          return tokens
        },
      })
      return config
    },
  },
})
