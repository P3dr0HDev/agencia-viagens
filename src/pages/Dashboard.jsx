import { Link } from 'react-router-dom'
import { listar } from '../services/storage'
import { useAuth } from '../services/hooks/useAuth'

const RESUMO = [
  { colecao: 'clientes', titulo: 'Clientes', para: '/clientes' },
  { colecao: 'destinos', titulo: 'Destinos', para: '/destinos' },
  { colecao: 'pacotes', titulo: 'Pacotes', para: '/pacotes' },
]

export default function Dashboard() {
  const { usuario } = useAuth()

  return (
    <section>
      <h1>Dashboard</h1>
      <p>Olá, {usuario?.nome}.</p>

      <ul className="resumo">
        {RESUMO.map((item) => (
          <li key={item.colecao} className="cartao">
            <h2>{item.titulo}</h2>
            <p className="resumo-numero">{listar(item.colecao).length}</p>
            <Link to={item.para}>Ver {item.titulo.toLowerCase()}</Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
