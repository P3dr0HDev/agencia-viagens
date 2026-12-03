import { Link } from 'react-router-dom'
import { LogoMarca } from '../components/Logo'

const NaoEncontrado = () => {
  return (
    <section className="nao-encontrado">
      <LogoMarca tamanho={56} />
      <h1>Página não encontrada</h1>
      <p>Este endereço não existe no sistema. Confira o link ou volte ao painel.</p>
      <Link className="botao" to="/dashboard">
        Voltar ao painel
      </Link>
    </section>
  )
}

export default NaoEncontrado
