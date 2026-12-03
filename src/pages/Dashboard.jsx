import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { listarItens } from '../services/storage'

const RESUMO = [
  { colecao: 'clientes', titulo: 'Clientes', para: '/clientes' },
  { colecao: 'destinos', titulo: 'Destinos', para: '/destinos' },
  { colecao: 'pacotes', titulo: 'Pacotes', para: '/pacotes' },
]

const Dashboard = () => {
  const { usuario } = useContext(AuthContext)

  return (
    <section>
      <h1>Dashboard</h1>
      <p>Olá, {usuario.nome}.</p>

      <ul className="resumo">
        {RESUMO.map((item) => (
          <li key={item.colecao} className="cartao">
            <h2>{item.titulo}</h2>
            <p className="resumo-numero">{listarItens(item.colecao).length}</p>
            <Link to={item.para}>Ver {item.titulo.toLowerCase()}</Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Dashboard
