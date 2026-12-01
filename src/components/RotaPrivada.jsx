import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../services/hooks/useAuth'

// Protege as rotas internas: sem sessão, manda para o login lembrando a página pedida.
export default function RotaPrivada() {
  const { logado } = useAuth()
  const location = useLocation()

  if (!logado) {
    return <Navigate to="/login" replace state={{ de: location.pathname }} />
  }
  return <Outlet />
}
