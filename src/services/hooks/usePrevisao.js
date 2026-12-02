import { useCallback, useEffect, useState } from 'react'
import { buscarCoordenadas, buscarPrevisao } from '../api/openMeteo'

// Busca a previsão dos próximos 7 dias do destino (Open-Meteo) sempre que o destino muda.
// "carregando" é derivado: há um destino e o resultado guardado ainda não é dele.
export function usePrevisao(destino) {
  const [tentativa, setTentativa] = useState(0)
  const [resultado, setResultado] = useState({ chave: null, previsao: null, erro: '' })

  const chave = destino ? `${destino.id}:${destino.latitude}:${destino.longitude}:${tentativa}` : null

  useEffect(() => {
    if (!destino) return
    let cancelado = false

    async function carregar() {
      try {
        let { latitude, longitude } = destino
        // Destino antigo sem coordenadas: localiza a cidade antes.
        if (latitude == null || longitude == null) {
          ;({ latitude, longitude } = await buscarCoordenadas(destino.cidade, destino.paisCodigo))
        }
        const previsao = await buscarPrevisao(latitude, longitude)
        if (!cancelado) setResultado({ chave, previsao, erro: '' })
      } catch (e) {
        if (!cancelado) {
          const erro = e.isAxiosError ? 'Não foi possível consultar a previsão do tempo agora.' : e.message
          setResultado({ chave, previsao: null, erro })
        }
      }
    }

    carregar()
    return () => {
      cancelado = true
    }
    // "chave" já resume destino (id + coordenadas) e a tentativa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])

  const atual = resultado.chave === chave
  const tentarDeNovo = useCallback(() => setTentativa((t) => t + 1), [])

  return {
    previsao: atual ? resultado.previsao : null,
    erro: atual ? resultado.erro : '',
    carregando: !!destino && !atual,
    tentarDeNovo,
  }
}
