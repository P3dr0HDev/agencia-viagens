import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { autenticar, encerrarSessao, lerSessao } from '../services/auth'

// Guarda quem está logado. A sessão fica no LocalStorage para sobreviver ao F5.
export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState(lerSessao)

  const entrar = useCallback((email, senha) => {
    setSessao(autenticar(email, senha))
  }, [])

  const sair = useCallback(() => {
    encerrarSessao()
    setSessao(null)
  }, [])

  const valor = useMemo(
    () => ({ usuario: sessao?.usuario ?? null, logado: !!sessao, entrar, sair }),
    [sessao, entrar, sair],
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
