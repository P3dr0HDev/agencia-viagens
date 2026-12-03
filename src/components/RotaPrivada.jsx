import { useContext, useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

// Protege as telas internas: sem login, manda para a tela de login.
const RotaPrivada = () => {
  const { usuario } = useContext(AuthContext)
  const navigate = useNavigate()

  useEffect(() => {
    if (!usuario) {
      navigate('/login')
    }
  }, [usuario, navigate])

  // Enquanto redireciona, não mostra nada
  if (!usuario) return null

  // O Outlet mostra a rota filha (Layout e as telas)
  return <Outlet />
}

export default RotaPrivada
