import { Link } from 'react-router-dom'

const NaoEncontrado = () => {
  return (
    <section>
      <h1>404 - Página não encontrada</h1>
      <p>O endereço acessado não existe.</p>
      <Link to="/dashboard">Voltar ao dashboard</Link>
    </section>
  )
}

export default NaoEncontrado
