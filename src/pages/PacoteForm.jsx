import { useContext, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Campo from '../components/Campo'
import CampoSelect from '../components/CampoSelect'
import PrevisaoTempo from '../components/PrevisaoTempo'
import { MensagemContext } from '../context/MensagemContext'
import { descreverMoeda } from '../interfaces/destino'
import { PACOTE_VAZIO, calcularDuracao, descreverDuracao, hoje, validarPacote } from '../interfaces/pacote'
import { temErros } from '../interfaces/validacao'
import { atualizarItem, buscarItem, criarItem, listarItens } from '../services/storage'

// O mesmo formulário serve para incluir (/pacotes/novo) e alterar (/pacotes/:id/editar)
const PacoteForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { mostrarMensagem } = useContext(MensagemContext)
  const destinos = listarItens('destinos')

  const existente = id ? buscarItem('pacotes', id) : null
  const inicial = existente || PACOTE_VAZIO

  const [nome, setNome] = useState(inicial.nome)
  const [destinoId, setDestinoId] = useState(inicial.destinoId)
  const [dataInicio, setDataInicio] = useState(inicial.dataInicio)
  const [dataFim, setDataFim] = useState(inicial.dataFim)
  const [preco, setPreco] = useState(inicial.preco)
  const [descricao, setDescricao] = useState(inicial.descricao)
  const [erros, setErros] = useState({})

  if (id && !existente) {
    return (
      <section>
        <h1>Pacote não encontrado</h1>
        <Link to="/pacotes">Voltar para a lista</Link>
      </section>
    )
  }

  if (destinos.length === 0) {
    return (
      <section>
        <h1>Novo pacote</h1>
        <p>Para criar um pacote, cadastre primeiro um destino.</p>
        <Link className="botao" to="/destinos/novo">
          Cadastrar destino
        </Link>
      </section>
    )
  }

  // Destino escolhido no select (para mostrar bandeira, moeda e previsão do tempo)
  const destino = destinos.find((d) => d.id === destinoId)
  const duracao = calcularDuracao(dataInicio, dataFim)

  const handleSubmit = (event) => {
    event.preventDefault()

    const pacote = {
      nome: nome.trim(),
      destinoId,
      dataInicio,
      dataFim,
      preco: preco === '' ? '' : Number(preco),
      descricao: descricao.trim(),
    }

    const novosErros = validarPacote(pacote, !existente)
    setErros(novosErros)
    if (temErros(novosErros)) return

    if (existente) {
      atualizarItem('pacotes', id, pacote)
      mostrarMensagem('Pacote "' + pacote.nome + '" atualizado.')
    } else {
      criarItem('pacotes', pacote)
      mostrarMensagem('Pacote "' + pacote.nome + '" cadastrado.')
    }
    navigate('/pacotes')
  }

  return (
    <section>
      <h1>{existente ? 'Editar pacote' : 'Novo pacote'}</h1>

      <form className="formulario" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend>Pacote</legend>
          <Campo label="Nome do pacote" name="nome" value={nome} onChange={(e) => setNome(e.target.value)} erro={erros.nome} />
          <CampoSelect
            label="Destino"
            name="destinoId"
            value={destinoId}
            onChange={(e) => setDestinoId(e.target.value)}
            erro={erros.destinoId}
            ajuda="Não encontrou? Cadastre o destino na tela Destinos."
          >
            <option value="">Selecione</option>
            {destinos.map((d) => (
              <option key={d.id} value={d.id}>
                {d.cidade} – {d.pais}
              </option>
            ))}
          </CampoSelect>

          {destino && (
            <div className="destino-escolhido">
              <div className="pais-selecionado">
                <img className="bandeira" src={destino.bandeiraUrl} alt="" />
                <div>
                  <strong>
                    {destino.cidade}, {destino.pais}
                  </strong>
                  <br />
                  Moeda local: {descreverMoeda(destino)}
                </div>
              </div>
              <PrevisaoTempo destino={destino} />
            </div>
          )}
        </fieldset>

        <fieldset>
          <legend>Período e preço</legend>
          <div className="grade">
            <Campo
              label="Início"
              name="dataInicio"
              type="date"
              min={existente ? undefined : hoje()}
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              erro={erros.dataInicio}
            />
            <Campo
              label="Término"
              name="dataFim"
              type="date"
              min={dataInicio}
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              erro={erros.dataFim}
            />
            <Campo
              label="Preço por pessoa (R$)"
              name="preco"
              type="number"
              min="0.01"
              step="0.01"
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
              erro={erros.preco}
            />
          </div>
          <p className="duracao">
            Duração: <strong>{descreverDuracao(duracao)}</strong>
          </p>
        </fieldset>

        <fieldset>
          <legend>Descrição</legend>
          <div className="campo">
            <label htmlFor="descricao">O que está incluído (opcional)</label>
            <textarea
              id="descricao"
              name="descricao"
              rows={3}
              maxLength={500}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
            <small className="campo-ajuda">{descricao.length}/500 caracteres</small>
          </div>
        </fieldset>

        <div className="acoes">
          <Link className="botao secundario" to="/pacotes">
            Cancelar
          </Link>
          <button type="submit">{existente ? 'Salvar alterações' : 'Cadastrar pacote'}</button>
        </div>
      </form>
    </section>
  )
}

export default PacoteForm
