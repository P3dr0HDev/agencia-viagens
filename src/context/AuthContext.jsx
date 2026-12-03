import { createContext, useState } from 'react'
import { autenticar, encerrarSessao, lerSessao } from '../services/auth'

// Contexto do login: qualquer tela pode saber quem está logado (useContext)
export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  // Começa com a sessão salva no LocalStorage (assim o login sobrevive ao F5)
  const [usuario, setUsuario] = useState(lerSessao())

  // Devolve true se o login deu certo
  const entrar = (email, senha) => {
    const logado = autenticar(email, senha)
    setUsuario(logado)
    return logado !== null
  }

  const sair = () => {
    encerrarSessao()
    setUsuario(null)
  }

  const valorContexto = {
    usuario,
    entrar,
    sair,
  }

  return <AuthContext.Provider value={valorContexto}>{children}</AuthContext.Provider>
}
