import { useContext, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Campo from '../components/Campo'
import Carregando from '../components/Carregando'
import { MensagemContext } from '../context/MensagemContext'
import { descreverMoeda, validarDestino } from '../interfaces/destino'
import { temErros } from '../interfaces/validacao'
import { buscarPaises, mensagemErroPaises } from '../services/api/restCountries'
import { buscarCoordenadas } from '../services/api/openMeteo'
import { atualizarItem, buscarItem, criarItem, listarItens } from '../services/storage'

// O mesmo formulário serve para incluir (/destinos/novo) e alterar (/destinos/:id/editar)
const DestinoForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { mostrarMensagem } = useContext(MensagemContext)

  const existente = id ? buscarItem('destinos', id) : null

  // "pais" guarda os dados vindos da REST Countries (nome, código, moeda, bandeira)
  const [pais, setPais] = useState(existente)
  const [cidade, setCidade] = useState(existente ? existente.cidade : '')
  const [latitude, setLatitude] = useState(existente ? existente.latitude : null)
  const [longitude, setLongitude] = useState(existente ? existente.longitude : null)
  const [erros, setErros] = useState({})

  // Estados da pesquisa de país (REST Countries)
  const [termoPais, setTermoPais] = useState('')
  const [resultados, setResultados] = useState([])
  const [carregandoPaises, setCarregandoPaises] = useState(false)
  const [erroPaises, setErroPaises] = useState('')

  // Estados da localização da cidade (Open-Meteo)
  const [carregandoCidade, setCarregandoCidade] = useState(false)
  const [erroCidade, setErroCidade] = useState('')

  if (id && !existente) {
    return (
      <section>
        <h1>Destino não encontrado</h1>
        <Link to="/destinos">Voltar para a lista</Link>
      </section>
    )
  }

  // ---------- REST Countries ----------
  const pesquisarPais = async () => {
    setResultados([])
    setErroPaises('')
    if (termoPais.trim().length < 2) {
      setErroPaises('Digite pelo menos 2 letras do país.')
      return
    }

    setCarregandoPaises(true)
    try {
      const paises = await buscarPaises(termoPais)
      if (paises.length === 0) {
        setErroPaises('Nenhum país encontrado com esse nome.')
      }
      setResultados(paises)
    } catch (error) {
      console.log(error)
      setErroPaises(mensagemErroPaises(error))
    }
    setCarregandoPaises(false)
  }

  // Enter no campo de pesquisa pesquisa o país (em vez de enviar o formulário)
  const handleTermoKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      pesquisarPais()
    }
  }

  const selecionarPais = (paisEscolhido) => {
    setPais(paisEscolhido)
    // As coordenadas serão as da cidade, buscadas ao salvar
    setLatitude(null)
    setLongitude(null)
    setResultados([])
    setTermoPais('')
  }

  const handleCidadeChange = (event) => {
    setCidade(event.target.value)
    setLatitude(null)
    setLongitude(null)
    setErroCidade('')
  }

  // ---------- Salvar ----------
  const handleSubmit = async (event) => {
    event.preventDefault()

    const destino = {
      cidade: cidade.trim(),
      pais: pais ? pais.pais : '',
      paisCodigo: pais ? pais.paisCodigo : '',
      capital: pais ? pais.capital : '',
      moedaCodigo: pais ? pais.moedaCodigo : '',
      moedaNome: pais ? pais.moedaNome : '',
      moedaSimbolo: pais ? pais.moedaSimbolo : '',
      bandeiraUrl: pais ? pais.bandeiraUrl : '',
      latitude,
      longitude,
    }

    const outros = listarItens('destinos').filter((d) => d.id !== id)
    const novosErros = validarDestino(destino, outros)
    setErros(novosErros)
    if (temErros(novosErros)) return

    // Open-Meteo: confere se a cidade existe no país e guarda as coordenadas
    // (usadas na previsão do tempo dos pacotes). Só consulta se ainda não tiver.
    if (destino.latitude === null) {
      setCarregandoCidade(true)
      try {
        const coordenadas = await buscarCoordenadas(destino.cidade, destino.paisCodigo)
        destino.latitude = coordenadas.latitude
        destino.longitude = coordenadas.longitude
      } catch (error) {
        console.log(error)
        // Erro do Axios = problema de conexão; senão é a nossa mensagem de "cidade não encontrada"
        if (error.isAxiosError) {
          setErroCidade('Não foi possível localizar a cidade agora. Tente novamente.')
        } else {
          setErroCidade(error.message)
        }
        setCarregandoCidade(false)
        return
      }
      setCarregandoCidade(false)
    }

    if (existente) {
      atualizarItem('destinos', id, destino)
      mostrarMensagem('Destino "' + destino.cidade + '" atualizado.')
    } else {
      criarItem('destinos', destino)
      mostrarMensagem('Destino "' + destino.cidade + '" cadastrado.')
    }
    navigate('/destinos')
  }

  return (
    <section>
      <h1>{existente ? 'Editar destino' : 'Novo destino'}</h1>

      <form className="formulario" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend>País</legend>

          {pais ? (
            <div className="pais-selecionado">
              <img className="bandeira" src={pais.bandeiraUrl} alt="" />
              <div>
                <strong>{pais.pais}</strong> ({pais.paisCodigo})
                <br />
                Moeda: {descreverMoeda(pais)}
              </div>
            </div>
          ) : (
            <p className={erros.pais ? 'campo-erro' : ''}>{erros.pais ? erros.pais : 'Nenhum país selecionado.'}</p>
          )}

          <div className="linha-busca">
            <Campo
              label={pais ? 'Trocar país' : 'Pesquisar país'}
              name="termoPais"
              type="search"
              placeholder="Ex.: Alemanha, Japan, Chile"
              value={termoPais}
              onChange={(e) => setTermoPais(e.target.value)}
              onKeyDown={handleTermoKeyDown}
              erro={erroPaises}
              ajuda="País, moeda e bandeira vêm da REST Countries."
            />
            <button type="button" className="secundario" onClick={pesquisarPais} disabled={carregandoPaises}>
              Pesquisar
            </button>
            {carregandoPaises && <Carregando texto="Consultando países..." />}
          </div>

          {resultados.length > 0 && (
            <ul className="resultados-pais">
              {resultados.map((item) => (
                <li key={item.paisCodigo}>
                  <button type="button" className="secundario" onClick={() => selecionarPais(item)}>
                    <img className="bandeira" src={item.bandeiraUrl} alt="" />
                    <span>
                      {item.pais} — {descreverMoeda(item)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        <fieldset>
          <legend>Cidade</legend>
          <div className="linha-busca">
            <Campo
              label="Cidade"
              name="cidade"
              value={cidade}
              onChange={handleCidadeChange}
              erro={erros.cidade || erroCidade}
              ajuda={
                (pais && pais.capital ? 'Capital: ' + pais.capital + '. ' : '') +
                'A cidade é localizada pela Open-Meteo para a previsão do tempo.'
              }
            />
            {carregandoCidade && <Carregando texto="Localizando cidade..." />}
          </div>
        </fieldset>

        <div className="acoes">
          <Link className="botao secundario" to="/destinos">
            Cancelar
          </Link>
          <button type="submit" disabled={carregandoCidade}>
            {existente ? 'Salvar alterações' : 'Cadastrar destino'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default DestinoForm
