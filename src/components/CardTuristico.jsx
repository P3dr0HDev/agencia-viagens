import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { avisoValor, calcularDuracao, descreverDuracao } from '../interfaces/pacote'
import { buscarTemperaturaAtual, descreverTempo } from '../services/api/openMeteo'
import { formatarData, formatarMoeda } from '../services/formatos'

// Card turístico (desafio opcional do trabalho): bandeira, temperatura e preço.
// A temperatura de agora no destino vem da Open-Meteo.
const CardTuristico = ({ pacote, destino, vagas, onClicarLink }) => {
  const [clima, setClima] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)

  const latitude = destino ? destino.latitude : null
  const longitude = destino ? destino.longitude : null
  const temCoordenadas = latitude !== null && longitude !== null

  // Busca de novo sempre que o destino (as coordenadas) mudar
  useEffect(() => {
    if (!temCoordenadas) return

    const carregarClima = async () => {
      setCarregando(true)
      setErro(false)
      try {
        const dados = await buscarTemperaturaAtual(latitude, longitude)
        setClima(dados)
      } catch (error) {
        console.log(error)
        setErro(true)
      }
      setCarregando(false)
    }

    carregarClima()
  }, [latitude, longitude, temCoordenadas])

  // Texto da temperatura conforme a situação da consulta
  let textoClima = 'Temperatura indisponível'
  if (temCoordenadas && carregando) textoClima = 'Consultando temperatura...'
  else if (!erro && clima) textoClima = Math.round(clima.temperatura) + ' °C agora, ' + descreverTempo(clima.codigo).toLowerCase()

  return (
    <article className="card-turistico">
      <div className="card-topo">
        {destino && <img className="card-bandeira" src={destino.bandeiraUrl} alt={'Bandeira: ' + destino.pais} />}
        <div>
          <h2 className="card-cidade">{destino ? destino.cidade : 'Destino removido'}</h2>
          {destino && <p className="card-pais">{destino.pais}</p>}
        </div>
      </div>

      <p className="card-clima" aria-live="polite">
        {textoClima}
      </p>

      <h3 className="card-pacote">
        <Link to={'/pacotes/' + pacote.id} onClick={onClicarLink}>
          {pacote.nome}
        </Link>
      </h3>
      <p className="card-periodo">
        {formatarData(pacote.dataInicio)} a {formatarData(pacote.dataFim)}
        <br />
        {descreverDuracao(calcularDuracao(pacote.dataInicio, pacote.dataFim))}
      </p>
      {vagas !== undefined && (
        <p className="card-vagas">
          {vagas === 0 ? <span className="selo selo-esgotado">Esgotado</span> : <span className="selo selo-disponivel">{vagas === Infinity ? 'Vagas ilimitadas' : vagas + ' vaga(s)'}</span>}
        </p>
      )}

      <p className="card-preco">
        {formatarMoeda(pacote.preco)}* <span>por pessoa</span>
      </p>
      <p className="aviso-valor">{avisoValor(pacote.origem)}</p>
    </article>
  )
}

export default CardTuristico
