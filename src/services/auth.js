// Login SIMULADO (trabalho acadêmico, não é segurança real).
// Existe apenas um usuário de demonstração, conferido aqui no front-end.
export const USUARIO_DEMO = {
  nome: 'Agente TravelManager',
  email: 'admin@travelmanager.com',
  senha: 'travel123',
}

const CHAVE_SESSAO = 'travel:sessao'

// Devolve o usuário logado (ou null se ninguém estiver logado)
export const lerSessao = () => {
  const texto = localStorage.getItem(CHAVE_SESSAO)
  if (texto) {
    const usuario = JSON.parse(texto)
    // Sessão salva por uma versão antiga do sistema (sem nome): pede login de novo
    if (usuario.nome) return usuario
  }
  return null
}

// Confere e-mail e senha. Se estiverem certos, salva a sessão e devolve o usuário.
export const autenticar = (email, senha) => {
  if (email.trim().toLowerCase() !== USUARIO_DEMO.email || senha !== USUARIO_DEMO.senha) {
    return null
  }
  const usuario = { nome: USUARIO_DEMO.nome, email: USUARIO_DEMO.email }
  localStorage.setItem(CHAVE_SESSAO, JSON.stringify(usuario))
  return usuario
}

export const encerrarSessao = () => {
  localStorage.removeItem(CHAVE_SESSAO)
}
