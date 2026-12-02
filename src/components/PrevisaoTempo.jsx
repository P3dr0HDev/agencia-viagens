import Alerta from './Alerta'
import Carregando from './Carregando'
import { descreverTempo } from '../services/api/openMeteo'
import { usePrevisao } from '../services/hooks/usePrevisao'

const diaSemana = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' })

function formatarDia(iso) {
  return diaSemana.format(new Date(`${iso}T00:00:00Z`))
}

const graus = (valor) => `${Math.round(valor)} °C`

// Previsão dos próximos 7 dias da cidade do destino (Open-Meteo).
// "compacto" mostra só a temperatura atual (usado nos cards).
export default function PrevisaoTempo({ destino, compacto = false }) {
  const { previsao, erro, carregando, tentarDeNovo } = usePrevisao(destino)

  if (!destino) return null

  if (carregando) return <Carregando texto="Consultando previsão do tempo..." />

  if (erro) {
    return (
      <div>
        <Alerta tipo="erro">{erro}</Alerta>
        {!compacto && (
          <button type="button" className="secundario" onClick={tentarDeNovo}>
            Tentar de novo
          </button>
        )}
      </div>
    )
  }

  if (!previsao) return null

  const { atual, dias } = previsao

  if (compacto) {
    return (
      <span className="temperatura">
        {graus(atual.temperatura)} · {descreverTempo(atual.codigo)}
      </span>
    )
  }

  return (
    <section className="previsao" aria-label={`Previsão do tempo em ${destino.cidade}`}>
      <p className="previsao-atual">
        Agora em {destino.cidade}: <strong>{graus(atual.temperatura)}</strong>, {descreverTempo(atual.codigo)}
      </p>
      <ul className="previsao-dias">
        {dias.map((dia) => (
          <li key={dia.data} className="cartao">
            <span className="previsao-data">{formatarDia(dia.data)}</span>
            <span>{descreverTempo(dia.codigo)}</span>
            <span>
              <span className="visualmente-oculto">Mínima </span>
              {graus(dia.minima)}
              {' / '}
              <span className="visualmente-oculto">Máxima </span>
              {graus(dia.maxima)}
            </span>
          </li>
        ))}
      </ul>
      <small className="campo-ajuda">Fonte: Open-Meteo. Previsão dos próximos 7 dias.</small>
    </section>
  )
}
