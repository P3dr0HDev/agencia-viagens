import { useCallback, useState } from 'react'

// Hook genérico para consultas a APIs: controla carregando/erro de qualquer função assíncrona.
// - Erro do Axios (rede, servidor fora) → mostra "mensagemFalha".
// - Erro nosso (ex.: "CEP não encontrado.") → mostra a própria mensagem.
export function useConsulta(funcao, mensagemFalha = 'Não foi possível consultar o serviço agora.') {
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  const executar = useCallback(
    async (...args) => {
      setCarregando(true)
      setErro('')
      try {
        return await funcao(...args)
      } catch (e) {
        setErro(e.isAxiosError ? mensagemFalha : e.message)
        return null
      } finally {
        setCarregando(false)
      }
    },
    [funcao, mensagemFalha],
  )

  const limparErro = useCallback(() => setErro(''), [])

  return { executar, carregando, erro, limparErro }
}
