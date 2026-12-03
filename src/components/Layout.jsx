import { useContext } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { MensagemContext } from '../context/MensagemContext'
import Alerta from './Alerta'

const LINKS = [
  { para: '/dashboard', texto: 'Dashboard' },
  { para: '/clientes', texto: 'Clientes' },
  { para: '/destinos', texto: 'Destinos' },
  { para: '/pacotes', texto: 'Pacotes' },
]

// Estrutura que se repete em todas as telas internas: cabeçalho, menu e mensagem.
// O <Outlet /> é trocado pela tela da rota atual.
const Layout = () => {
  const { usuario, sair } = useContext(AuthContext)
  const { mensagem, tipo, limparMensagem } = useContext(MensagemContext)
  const navigate = useNavigate()

  const handleSair = () => {
    sair()
    limparMensagem()
    navigate('/login')
  }

  return (
    <div>
      <header className="cabecalho">
        <span className="marca">TravelManager</span>

        <nav aria-label="Menu principal">
          <ul className="menu">
            {LINKS.map((link) => (
              <li key={link.para}>
                {/* NavLink: adiciona a classe "ativo" quando a rota está ativa */}
                <NavLink
                  to={link.para}
                  className={({ isActive }) => (isActive ? 'ativo' : '')}
                  onClick={limparMensagem}
                >
                  {link.texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="usuario">
          <span>{usuario.nome}</span>
          <button type="button" onClick={handleSair}>
            Sair
          </button>
        </div>
      </header>

      <main className="conteudo">
        <Alerta tipo={tipo} texto={mensagem} onFechar={limparMensagem} />
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
