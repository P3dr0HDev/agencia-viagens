import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Campo from '../components/Campo'
import { AuthContext } from '../context/AuthContext'
import { USUARIO_DEMO } from '../services/auth'

const Login = () => {
  const { usuario, entrar } = useContext(AuthContext)
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState({})
  const [mensagem, setMensagem] = useState('')

  // Quem já está logado vai direto para o dashboard
  useEffect(() => {
    if (usuario) {
      navigate('/dashboard')
    }
  }, [usuario, navigate])

  const handleSubmit = (event) => {
    event.preventDefault()
    setMensagem('')

    // Validação dos campos
    const novosErros = {}
    if (email.trim() === '') novosErros.email = 'Informe o e-mail.'
    if (senha === '') novosErros.senha = 'Informe a senha.'
    setErros(novosErros)
    if (novosErros.email || novosErros.senha) return

    const deuCerto = entrar(email, senha)
    if (deuCerto) {
      navigate('/dashboard')
    } else {
      setMensagem('E-mail ou senha incorretos.')
    }
  }

  return (
    <main className="pagina-login">
      <form className="cartao" onSubmit={handleSubmit} noValidate>
        <h1>TravelManager</h1>
        <p>Entre para gerenciar clientes, destinos e pacotes.</p>

        <Alerta tipo="erro" texto={mensagem} />

        <Campo
          label="E-mail"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          erro={erros.email}
        />
        <Campo
          label="Senha"
          name="senha"
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          erro={erros.senha}
        />

        <button type="submit">Entrar</button>

        <p className="dica">
          Acesso de demonstração: <strong>{USUARIO_DEMO.email}</strong> / <strong>{USUARIO_DEMO.senha}</strong>
        </p>
      </form>
    </main>
  )
}

export default Login
