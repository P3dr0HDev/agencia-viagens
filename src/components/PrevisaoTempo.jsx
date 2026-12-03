import { useEffect, useState } from 'react'
import { buscarPrevisao, descreverTempo } from '../services/api/openMeteo'
import { formatarData } from '../services/formatos'
import Alerta from './Alerta'
import Carregando from './Carregando'

// Mostra a previsão do tempo (Open-Meteo) da cidade do destino: agora + 7 dias.
const PrevisaoTempo = ({ destino }) => {
  const [previsao, setPrevisao] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const latitude = destino.latitude
  const longitude = destino.longitude

  // Busca de novo sempre que o destino (as coordenadas) mudar
  useEffect(() => {
    const carregarPrevisao = async () => {
      setCarregando(true)
      setErro('')
      try {
        const dados = await buscarPrevisao(latitude, longitude)
        setPrevisao(dados)
      } catch (error) {
        console.log(error)
        setErro('Não foi possível consultar a previsão do tempo agora.')
      }
      setCarregando(false)
    }

    carregarPrevisao()
  }, [latitude, longitude])

  if (carregando) return <Carregando texto="Consultando previsão do tempo..." />

  if (erro) return <Alerta tipo="erro" texto={erro} />

  return (
    <section className="previsao">
      <p className="previsao-atual">
        Agora em {destino.cidade}: <strong>{Math.round(previsao.temperaturaAtual)} °C</strong>,{' '}
        {descreverTempo(previsao.codigoAtual)}
      </p>

      <ul className="previsao-dias">
        {previsao.dias.map((dia) => (
          <li key={dia.data} className="cartao">
            <span className="previsao-data">{formatarData(dia.data).slice(0, 5)}</span>
            <span>{descreverTempo(dia.codigo)}</span>
            <span className="previsao-temp">Máx. {Math.round(dia.maxima)} °C</span>
            <span className="previsao-temp">Mín. {Math.round(dia.minima)} °C</span>
          </li>
        ))}
      </ul>
      <small className="campo-ajuda">Fonte: Open-Meteo. Previsão dos próximos 7 dias.</small>
    </section>
  )
}

export default PrevisaoTempo
