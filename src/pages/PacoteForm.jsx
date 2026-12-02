import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Campo from '../components/Campo'
import PrevisaoTempo from '../components/PrevisaoTempo'
import { PACOTE_VAZIO, calcularDuracao, descreverDuracao, hojeIso, validarPacote } from '../interfaces/pacote'
import { descreverMoeda } from '../interfaces/destino'
import { useColecao } from '../services/hooks/useColecao'

// Mesmo formulário para incluir (/pacotes/novo) e alterar (/pacotes/:id/editar).
export default function PacoteForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { buscarPorId, criar, atualizar } = useColecao('pacotes')
  const { itens: destinos } = useColecao('destinos')
  const existente = id ? buscarPorId(id) : null

  const [form, setForm] = useState(() => ({ ...PACOTE_VAZIO, ...existente, preco: existente?.preco ?? '' }))
  const [erros, setErros] = useState({})
  const formRef = useRef(null)

  if (id && !existente) {
    return (
      <section>
        <h1>Pacote não encontrado</h1>
        <Link to="/pacotes">Voltar para a lista</Link>
      </section>
    )
  }

  if (!destinos.length) {
    return (
      <section>
        <h1>{existente ? 'Editar pacote' : 'Novo pacote'}</h1>
        <p>Para criar um pacote, cadastre primeiro um destino.</p>
        <Link className="botao" to="/destinos/novo">
          Cadastrar destino
        </Link>
      </section>
    )
  }

  const destino = destinos.find((d) => d.id === form.destinoId)
  const duracao = calcularDuracao(form.dataInicio, form.dataFim)
  const hoje = hojeIso()

  function handleChange(event) {
    const { name, value } = event.target
    setForm((atual) => ({ ...atual, [name]: value }))
    setErros((atual) => ({ ...atual, [name]: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const novosErros = validarPacote(form, { destinos, novo: !existente })
    setErros(novosErros)
    if (Object.keys(novosErros).length) {
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0)
      return
    }

    const dados = {
      ...form,
      nome: form.nome.trim(),
      descricao: form.descricao.trim(),
      preco: Number(form.preco),
      duracaoDias: duracao,
    }
    if (existente) {
      atualizar(id, dados)
      navigate('/pacotes', { state: { mensagem: `Pacote "${dados.nome}" atualizado.` } })
    } else {
      criar(dados)
      navigate('/pacotes', { state: { mensagem: `Pacote "${dados.nome}" cadastrado.` } })
    }
  }

  return (
    <section>
      <h1>{existente ? 'Editar pacote' : 'Novo pacote'}</h1>

      <form ref={formRef} className="formulario" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend>Pacote</legend>
          <Campo label="Nome do pacote" name="nome" required value={form.nome} onChange={handleChange} erro={erros.nome} />
          <Campo
            label="Destino"
            name="destinoId"
            como="select"
            required
            value={form.destinoId}
            onChange={handleChange}
            erro={erros.destinoId}
            ajuda="Não encontrou? Cadastre o destino na tela Destinos."
          >
            <option value="">Selecione</option>
            {destinos.map((d) => (
              <option key={d.id} value={d.id}>
                {d.cidade} – {d.pais}
              </option>
            ))}
          </Campo>

          {destino && (
            <div className="destino-escolhido">
              <div className="pais-selecionado">
                {destino.bandeiraUrl && <img className="bandeira" src={destino.bandeiraUrl} alt="" />}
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
              required
              min={existente ? undefined : hoje}
              value={form.dataInicio}
              onChange={handleChange}
              erro={erros.dataInicio}
            />
            <Campo
              label="Término"
              name="dataFim"
              type="date"
              required
              min={form.dataInicio || (existente ? undefined : hoje)}
              value={form.dataFim}
              onChange={handleChange}
              erro={erros.dataFim}
            />
            <Campo
              label="Preço por pessoa (R$)"
              name="preco"
              type="number"
              required
              min="0.01"
              step="0.01"
              inputMode="decimal"
              value={form.preco}
              onChange={handleChange}
              erro={erros.preco}
            />
          </div>
          <p className="duracao" aria-live="polite">
            Duração: <strong>{descreverDuracao(duracao)}</strong>
          </p>
        </fieldset>

        <fieldset>
          <legend>Descrição</legend>
          <Campo
            label="O que está incluído (opcional)"
            name="descricao"
            como="textarea"
            rows={3}
            maxLength={500}
            value={form.descricao}
            onChange={handleChange}
            erro={erros.descricao}
            ajuda={`${form.descricao.length}/500 caracteres`}
          />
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
