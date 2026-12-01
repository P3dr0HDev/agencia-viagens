import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Campo from '../components/Campo'
import { useAuth } from '../services/hooks/useAuth'
import { USUARIO_DEMO } from '../services/auth'

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validar({ email, senha }) {
  const erros = {}
  if (!email.trim()) erros.email = 'Informe o e-mail.'
  else if (!EMAIL_VALIDO.test(email.trim())) erros.email = 'E-mail em formato inválido.'
  if (!senha) erros.senha = 'Informe a senha.'
  return erros
}

export default function Login() {
  const { logado, entrar } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', senha: '' })
  const [erros, setErros] = useState({})
  const [mensagem, setMensagem] = useState('')

  // Logado (já estava ou acabou de entrar): volta para a página pedida antes do login.
  if (logado) return <Navigate to={location.state?.de || '/dashboard'} replace />

  function handleChange(event) {
    const { name, value } = event.target
    setForm((atual) => ({ ...atual, [name]: value }))
    setErros((atual) => ({ ...atual, [name]: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    setMensagem('')

    const novosErros = validar(form)
    setErros(novosErros)
    if (Object.keys(novosErros).length) return

    try {
      entrar(form.email, form.senha) // o redirecionamento acontece no "if (logado)" acima
    } catch (erro) {
      setMensagem(erro.message)
    }
  }

  return (
    <main className="pagina-login">
      <form className="cartao" onSubmit={handleSubmit} noValidate>
        <h1>TravelManager</h1>
        <p>Entre para gerenciar clientes, destinos e pacotes.</p>

        <Alerta tipo="erro">{mensagem}</Alerta>

        <Campo
          label="E-mail"
          name="email"
          type="email"
          autoComplete="username"
          value={form.email}
          onChange={handleChange}
          erro={erros.email}
        />
        <Campo
          label="Senha"
          name="senha"
          type="password"
          autoComplete="current-password"
          value={form.senha}
          onChange={handleChange}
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
