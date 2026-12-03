import { createContext, useState } from 'react'

// Contexto da mensagem de aviso (ex.: "Cliente cadastrado.").
// O formulário define a mensagem e o Layout mostra, mesmo depois de trocar de tela.
export const MensagemContext = createContext()

export const MensagemProvider = ({ children }) => {
  const [mensagem, setMensagem] = useState('')
  const [tipo, setTipo] = useState('sucesso') // 'sucesso' ou 'erro'

  const mostrarMensagem = (texto, novoTipo) => {
    setMensagem(texto)
    setTipo(novoTipo || 'sucesso')
  }

  const limparMensagem = () => {
    setMensagem('')
  }

  const valorContexto = {
    mensagem,
    tipo,
    mostrarMensagem,
    limparMensagem,
  }

  return <MensagemContext.Provider value={valorContexto}>{children}</MensagemContext.Provider>
}
