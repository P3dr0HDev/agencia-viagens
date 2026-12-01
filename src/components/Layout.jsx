import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../services/hooks/useAuth'

const LINKS = [
  { para: '/dashboard', texto: 'Dashboard' },
  { para: '/clientes', texto: 'Clientes' },
  { para: '/destinos', texto: 'Destinos' },
  { para: '/pacotes', texto: 'Pacotes' },
]

// Estrutura comum das telas internas: cabeçalho, menu e conteúdo (Outlet).
export default function Layout() {
  const { usuario, sair } = useAuth()
  const navigate = useNavigate()

  function handleSair() {
    sair()
    navigate('/login', { replace: true })
  }

  return (
    <div className="layout">
      <a className="pular-conteudo" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="cabecalho">
        <span className="marca">TravelManager</span>

        <nav aria-label="Menu principal">
          <ul className="menu">
            {LINKS.map((link) => (
              <li key={link.para}>
                <NavLink to={link.para}>{link.texto}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="usuario">
          <span>{usuario?.nome}</span>
          <button type="button" onClick={handleSair}>
            Sair
          </button>
        </div>
      </header>

      <main id="conteudo" className="conteudo">
        <Outlet />
      </main>
    </div>
  )
}
