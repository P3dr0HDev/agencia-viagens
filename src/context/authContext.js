import { createContext } from 'react'

// Separado do Provider para o Fast Refresh do Vite funcionar (só componentes no .jsx).
export const AuthContext = createContext(null)
