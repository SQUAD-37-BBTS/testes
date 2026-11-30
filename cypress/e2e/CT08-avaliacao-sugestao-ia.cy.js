// CT08 — Preencher a Avaliação e ver a sugestão de IA | Tipo: Positivo
// Tela: detalhe do ativo > "Questionário de avaliação" (detalhe/QuestionarioCard.tsx)
// API: POST /ativos/:id/sugestao-ia (Gemini) e PUT /ativos/:id/contextualizacao
// Regras: a IA só preenche perguntas ainda em branco (nunca sobrescreve o usuário),
// marca as respostas como "Sugerido pela IA" e nada é gravado até clicar em "Salvar respostas".
//
// A resposta da IA é simulada (cy.intercept) para o teste ser determinístico.
// Para testar a IA real, defina IA_REAL=true em cypress.env.json (exige GEMINI_API_KEY no backend).

const PERGUNTAS = [
  'usa_ia',
  'usa_modelo_fundacional',
  'usa_dados_pessoais',
  'interage_com_cliente_final',
  'decisao_automatizada',
  'supervisao_humana',
]
const rotulo = (valor) => (valor ? 'Sim' : 'Não')

describe('CT08 - Preencher a Avaliação e ver a sugestão de IA', () => {
  let ativo

  beforeEach(() => {
    cy.criarAtivoViaApi('USUARIO', { nome: `[E2E] CT08 Avaliação ${Date.now()}` }).then((a) => {
      ativo = a
      cy.visitarComo('USUARIO', `/catalogo-ativos/${ativo.id}`)
      cy.contains('Questionário de avaliação').should('be.visible')
      cy.contains('Ainda não preenchido.')
    })
  })

  it('preenche parte da avaliação, aplica a sugestão da IA sem sobrescrever o usuário e salva', () => {
    cy.fixture('sugestao-ia').then((sugestao) => {
      cy.intercept('POST', `**/ativos/${ativo.id}/sugestao-ia`, { statusCode: 200, body: sugestao }).as('sugestaoIa')
      cy.intercept('PUT', `**/ativos/${ativo.id}/contextualizacao`).as('salvar')

      // O usuário responde uma pergunta antes de pedir a sugestão (a IA sugeriria "Sim").
      cy.selecionar('usa_ia', 'Não')

      cy.contains('button', 'Sugerir com IA').click()
      cy.wait('@sugestaoIa')
      cy.contains('Sugestões da IA aplicadas. Revise, confirme ou corrija cada resposta antes de salvar.')

      // A resposta do usuário foi mantida...
      cy.get('#usa_ia').should('contain.text', 'Não')
      // ...e as perguntas em branco receberam o valor sugerido, com a justificativa.
      PERGUNTAS.filter((p) => p !== 'usa_ia').forEach((p) => {
        const { valor, justificativa } = sugestao.sugestoes[p]
        cy.get(`#${p}`).should('contain.text', rotulo(valor))
        cy.contains('li', justificativa).should('contain.text', 'Sugerido pela IA')
      })
      cy.contains('li', sugestao.sugestoes.usa_ia.justificativa).should('not.exist')

      // Nada foi gravado ainda.
      cy.contains('Ainda não preenchido.')

      cy.contains('button', 'Salvar respostas').click()
      cy.wait('@salvar').then(({ request, response }) => {
        expect(response.statusCode).to.eq(200)
        const { respostas } = request.body
        expect(respostas.usa_ia).to.eq(false)
        expect(respostas.origens.usa_ia).to.eq('usuario')
        PERGUNTAS.filter((p) => p !== 'usa_ia').forEach((p) => {
          expect(respostas[p], p).to.eq(sugestao.sugestoes[p].valor)
          expect(respostas.origens[p], `origem de ${p}`).to.eq('ia')
        })
      })
      cy.contains('Questionário salvo.')
      cy.contains('Última atualização em')
    })
  })

  it('corrigir uma resposta sugerida faz ela deixar de contar como sugestão da IA', () => {
    cy.fixture('sugestao-ia').then((sugestao) => {
      cy.intercept('POST', `**/ativos/${ativo.id}/sugestao-ia`, { statusCode: 200, body: sugestao }).as('sugestaoIa')
      cy.intercept('PUT', `**/ativos/${ativo.id}/contextualizacao`).as('salvar')

      cy.contains('button', 'Sugerir com IA').click()
      cy.wait('@sugestaoIa')

      // A IA sugeriu "Sim" para dados pessoais; o usuário corrige para "Não".
      cy.selecionar('usa_dados_pessoais', 'Não')
      cy.contains('li', sugestao.sugestoes.usa_dados_pessoais.justificativa).should('not.exist')

      cy.contains('button', 'Salvar respostas').click()
      cy.wait('@salvar').its('request.body.respostas').should((r) => {
        expect(r.usa_dados_pessoais).to.eq(false)
        expect(r.origens.usa_dados_pessoais).to.eq('usuario')
      })
    })
  })

  it('com a IA indisponível, orienta o preenchimento manual', () => {
    cy.intercept('POST', `**/ativos/${ativo.id}/sugestao-ia`, {
      statusCode: 502,
      body: { statusCode: 502, message: 'Serviço de IA indisponível' },
    }).as('sugestaoIa')

    cy.contains('button', 'Sugerir com IA').click()
    cy.wait('@sugestaoIa')
    cy.contains('Sugestão automática indisponível no momento. Preencha o questionário manualmente.')
    PERGUNTAS.forEach((p) => cy.get(`#${p}`).should('contain.text', 'Não respondido'))
  })

  it('com a IA lenta, permite pular a sugestão após alguns segundos', () => {
    cy.intercept('POST', `**/ativos/${ativo.id}/sugestao-ia`, (req) => {
      req.reply({ delay: 8000, statusCode: 200, body: { origem: 'ia', modelo: 'x', sugestoes: {} } })
    })

    cy.contains('button', 'Sugerir com IA').click()
    cy.contains('button', 'Analisando a descrição...').should('be.disabled')
    cy.contains('button', 'Pular sugestão e preencher manualmente', { timeout: 6000 }).click()
    cy.contains('Sugestão ignorada. Preencha o questionário manualmente.')
  })
})

describe('CT08 - Sugestão de IA com a API real', () => {
  it('recusa descrição curta demais (< 30 caracteres) com mensagem da API', () => {
    cy.criarAtivoViaApi('USUARIO', { nome: `[E2E] CT08 Descrição curta ${Date.now()}`, descricao: 'Chatbot.' }).then((a) => {
      cy.intercept('POST', `**/ativos/${a.id}/sugestao-ia`).as('sugestaoIa')
      cy.visitarComo('USUARIO', `/catalogo-ativos/${a.id}`)
      cy.contains('button', 'Sugerir com IA').click()
      cy.wait('@sugestaoIa').its('response.statusCode').should('eq', 422)
      cy.contains('Descrição insuficiente para sugestão automática — preencha manualmente')
    })
  })

  const itIaReal = Cypress.env('IA_REAL') ? it : it.skip

  itIaReal('obtém sugestões reais do provedor de IA', () => {
    cy.criarAtivoViaApi('USUARIO', { nome: `[E2E] CT08 IA real ${Date.now()}` }).then((a) => {
      cy.intercept('POST', `**/ativos/${a.id}/sugestao-ia`).as('sugestaoIa')
      cy.visitarComo('USUARIO', `/catalogo-ativos/${a.id}`)
      cy.contains('button', 'Sugerir com IA').click()
      cy.wait('@sugestaoIa', { timeout: 20000 }).then(({ response }) => {
        expect(response.statusCode).to.eq(200)
        expect(response.body.origem).to.eq('ia')
        expect(Object.keys(response.body.sugestoes)).to.have.length.greaterThan(0)
      })
      cy.contains('Sugerido pela IA').should('be.visible')
    })
  })
})
