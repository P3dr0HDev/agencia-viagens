import { gravar, ler, remover } from './storage'

// Login SIMULADO (trabalho acadêmico, não é segurança real).
// Usuário de demonstração fixo, validado apenas no front-end.
export const USUARIO_DEMO = {
  nome: 'Agente TravelManager',
  email: 'admin@travelmanager.com',
  senha: 'travel123',
}

export function lerSessao() {
  return ler('sessao', null)
}

export function autenticar(email, senha) {
  const emailOk = email.trim().toLowerCase() === USUARIO_DEMO.email
  if (!emailOk || senha !== USUARIO_DEMO.senha) {
    throw new Error('E-mail ou senha incorretos.')
  }
  const sessao = {
    usuario: { nome: USUARIO_DEMO.nome, email: USUARIO_DEMO.email },
    logadoEm: new Date().toISOString(),
  }
  gravar('sessao', sessao)
  return sessao
}

export function encerrarSessao() {
  remover('sessao')
}
