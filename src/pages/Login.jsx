import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Campo from '../components/Campo'
import Logo from '../components/Logo'
import QuadroPartidas from '../components/QuadroPartidas'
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
    <div className="pagina-login">
      <aside className="login-vitrine">
        <Logo tamanho={44} className="logo-claro" />
        <p className="login-frase">Clientes, destinos e pacotes da agência num só lugar, do cadastro ao embarque.</p>
        <QuadroPartidas limite={3} comLinks={false} />
      </aside>

      <main className="login-area">
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <h1>Entrar</h1>
          <p className="login-sub">Use seu e-mail da agência para acessar o sistema.</p>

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
    </div>
  )
}

export default Login
