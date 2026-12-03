import { useContext } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { MensagemContext } from '../context/MensagemContext'
import Alerta from './Alerta'
import Icone from './Icone'
import Logo from './Logo'

const LINKS = [
  { para: '/dashboard', texto: 'Painel', icone: 'painel' },
  { para: '/clientes', texto: 'Clientes', icone: 'clientes' },
  { para: '/destinos', texto: 'Destinos', icone: 'destinos' },
  { para: '/pacotes', texto: 'Pacotes', icone: 'pacotes' },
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
    <div className="app">
      <a className="pular-conteudo" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="cabecalho">
        <Logo tamanho={36} className="logo-claro" />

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
                  <Icone nome={link.icone} />
                  <span>{link.texto}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="usuario">
          <span className="usuario-avatar" aria-hidden="true">
            {usuario.nome.charAt(0)}
          </span>
          <span className="usuario-nome">{usuario.nome}</span>
          <button type="button" className="botao-sair" onClick={handleSair}>
            <Icone nome="sair" tamanho={18} />
            <span>Sair</span>
          </button>
        </div>
      </header>

      <main id="conteudo" className="conteudo" tabIndex="-1">
        <Alerta tipo={tipo} texto={mensagem} onFechar={limparMensagem} />
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
