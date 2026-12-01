import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Campo from '../components/Campo'
import Carregando from '../components/Carregando'
import { DESTINO_VAZIO, descreverMoeda, validarDestino } from '../interfaces/destino'
import { buscarPaises } from '../services/api/restCountries'
import { buscarCoordenadas } from '../services/api/openMeteo'
import { useColecao } from '../services/hooks/useColecao'
import { useConsulta } from '../services/hooks/useConsulta'
import { normalizar } from '../services/formatos'

// Mesmo formulário para incluir (/destinos/novo) e alterar (/destinos/:id/editar).
export default function DestinoForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { itens: destinos, buscarPorId, criar, atualizar } = useColecao('destinos')
  const existente = id ? buscarPorId(id) : null

  const [form, setForm] = useState(() => ({ ...DESTINO_VAZIO, ...existente }))
  const [erros, setErros] = useState({})
  const [termoPais, setTermoPais] = useState('')
  const [resultados, setResultados] = useState([])
  const formRef = useRef(null)
  const cidadeRef = useRef(null)

  const consultaPaises = useConsulta(buscarPaises, 'Não foi possível consultar a REST Countries agora.')
  const consultaCidade = useConsulta(buscarCoordenadas, 'Não foi possível localizar a cidade agora. Tente novamente.')

  if (id && !existente) {
    return (
      <section>
        <h1>Destino não encontrado</h1>
        <Link to="/destinos">Voltar para a lista</Link>
      </section>
    )
  }

  // ---------- REST Countries ----------
  async function pesquisarPais() {
    setResultados([])
    const paises = await consultaPaises.executar(termoPais)
    if (paises) setResultados(paises)
  }

  // Enter no campo de pesquisa pesquisa o país em vez de enviar o formulário.
  function handleTermoKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      pesquisarPais()
    }
  }

  function selecionarPais(pais) {
    const mudouPais = pais.paisCodigo !== form.paisCodigo
    setForm((atual) => ({
      ...atual,
      ...pais,
      // Coordenadas serão as da cidade (Open-Meteo), não as da capital.
      latitude: mudouPais ? null : atual.latitude,
      longitude: mudouPais ? null : atual.longitude,
    }))
    setErros((atual) => ({ ...atual, pais: undefined, cidade: undefined }))
    setResultados([])
    setTermoPais('')
    cidadeRef.current?.focus()
  }

  function handleCidadeChange(event) {
    const cidade = event.target.value
    setForm((atual) => ({ ...atual, cidade, latitude: null, longitude: null }))
    setErros((atual) => ({ ...atual, cidade: undefined }))
    consultaCidade.limparErro()
  }

  // ---------- Salvar ----------
  async function handleSubmit(event) {
    event.preventDefault()
    const outros = destinos.filter((d) => d.id !== id)
    const novosErros = validarDestino(form, outros)
    setErros(novosErros)
    if (Object.keys(novosErros).length) {
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0)
      return
    }

    // Open-Meteo Geocoding: confirma que a cidade existe no país e guarda as coordenadas
    // (usadas depois na previsão do tempo dos pacotes). Só consulta se ainda não tiver.
    let { latitude, longitude } = form
    if (latitude == null || longitude == null) {
      const coordenadas = await consultaCidade.executar(form.cidade.trim(), form.paisCodigo)
      if (!coordenadas) {
        setTimeout(() => cidadeRef.current?.focus(), 0)
        return
      }
      ;({ latitude, longitude } = coordenadas)
    }

    const dados = { ...form, cidade: form.cidade.trim(), latitude, longitude }
    if (existente) {
      atualizar(id, dados)
      navigate('/destinos', { state: { mensagem: `Destino "${dados.cidade}" atualizado.` } })
    } else {
      criar(dados)
      navigate('/destinos', { state: { mensagem: `Destino "${dados.cidade}" cadastrado.` } })
    }
  }

  const jaCadastrado = (pais) =>
    destinos.some((d) => d.id !== id && d.paisCodigo === pais.paisCodigo && normalizar(d.cidade) === normalizar(form.cidade))

  return (
    <section>
      <h1>{existente ? 'Editar destino' : 'Novo destino'}</h1>

      <form ref={formRef} className="formulario" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend>País</legend>

          {form.paisCodigo ? (
            <div className="pais-selecionado" aria-live="polite">
              {form.bandeiraUrl && <img className="bandeira" src={form.bandeiraUrl} alt="" />}
              <div>
                <strong>{form.pais}</strong> ({form.paisCodigo})
                <br />
                Moeda: {descreverMoeda(form)}
              </div>
            </div>
          ) : (
            <p className={erros.pais ? 'campo-erro' : undefined}>{erros.pais || 'Nenhum país selecionado.'}</p>
          )}

          <div className="linha-busca">
            <Campo
              label={form.paisCodigo ? 'Trocar país' : 'Pesquisar país'}
              type="search"
              placeholder="Ex.: Alemanha, Japan, Chile"
              value={termoPais}
              onChange={(e) => setTermoPais(e.target.value)}
              onKeyDown={handleTermoKeyDown}
              erro={consultaPaises.erro}
              ajuda="Dados de país, moeda e bandeira vêm da REST Countries."
              aria-invalid={!!(erros.pais || consultaPaises.erro)}
            />
            <button type="button" className="secundario" onClick={pesquisarPais} disabled={consultaPaises.carregando}>
              Pesquisar
            </button>
            {consultaPaises.carregando && <Carregando texto="Consultando países..." />}
          </div>

          {resultados.length > 0 && (
            <ul className="resultados-pais" aria-label="Países encontrados">
              {resultados.map((pais) => (
                <li key={pais.paisCodigo}>
                  <button type="button" className="secundario" onClick={() => selecionarPais(pais)}>
                    {pais.bandeiraUrl && <img className="bandeira" src={pais.bandeiraUrl} alt="" />}
                    <span>
                      {pais.pais} — {descreverMoeda(pais)}
                      {jaCadastrado(pais) && ' (cidade já cadastrada neste país)'}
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
              required
              ref={cidadeRef}
              value={form.cidade}
              onChange={handleCidadeChange}
              erro={erros.cidade || consultaCidade.erro}
              ajuda={
                form.capital
                  ? `Capital: ${form.capital}. A cidade é localizada pela Open-Meteo para a previsão do tempo.`
                  : 'A cidade é localizada pela Open-Meteo para a previsão do tempo.'
              }
            />
            {consultaCidade.carregando && <Carregando texto="Localizando cidade..." />}
          </div>
          {form.latitude != null && (
            <Alerta tipo="info">
              Coordenadas: {Number(form.latitude).toFixed(2)}, {Number(form.longitude).toFixed(2)}
            </Alerta>
          )}
        </fieldset>

        <div className="acoes">
          <Link className="botao secundario" to="/destinos">
            Cancelar
          </Link>
          <button type="submit" disabled={consultaCidade.carregando}>
            {existente ? 'Salvar alterações' : 'Cadastrar destino'}
          </button>
        </div>
      </form>
    </section>
  )
}
