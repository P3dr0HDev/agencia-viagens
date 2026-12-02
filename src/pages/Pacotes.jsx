import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Campo from '../components/Campo'
import ConfirmarDialogo from '../components/ConfirmarDialogo'
import Tabela from '../components/Tabela'
import { calcularDuracao, descreverDuracao } from '../interfaces/pacote'
import { useColecao } from '../services/hooks/useColecao'
import { formatarData, formatarMoeda, normalizar } from '../services/formatos'

export default function Pacotes() {
  const { itens: pacotes, excluir } = useColecao('pacotes')
  const { itens: destinos } = useColecao('destinos')
  const location = useLocation()
  const navigate = useNavigate()

  const [mensagem, setMensagem] = useState(location.state?.mensagem || '')
  const [busca, setBusca] = useState('')
  const [destinoId, setDestinoId] = useState('')
  const [precoMaximo, setPrecoMaximo] = useState('')
  const [aPartirDe, setAPartirDe] = useState('')
  const [paraExcluir, setParaExcluir] = useState(null)

  const destinoPorId = useMemo(() => Object.fromEntries(destinos.map((d) => [d.id, d])), [destinos])

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim())
    const maximo = Number(precoMaximo)
    return pacotes
      .filter((p) => !destinoId || p.destinoId === destinoId)
      .filter((p) => !precoMaximo || Number(p.preco) <= maximo)
      .filter((p) => !aPartirDe || p.dataInicio >= aPartirDe)
      .filter((p) => {
        if (!termo) return true
        const d = destinoPorId[p.destinoId]
        return [p.nome, d?.cidade, d?.pais].some((v) => normalizar(v).includes(termo))
      })
      .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio))
  }, [pacotes, busca, destinoId, precoMaximo, aPartirDe, destinoPorId])

  const temFiltro = busca || destinoId || precoMaximo || aPartirDe

  function limparFiltros() {
    setBusca('')
    setDestinoId('')
    setPrecoMaximo('')
    setAPartirDe('')
  }

  function fecharMensagem() {
    setMensagem('')
    navigate(location.pathname, { replace: true, state: null })
  }

  function confirmarExclusao() {
    excluir(paraExcluir.id)
    setMensagem(`Pacote "${paraExcluir.nome}" excluído.`)
    setParaExcluir(null)
  }

  const colunas = [
    { titulo: 'Pacote', render: (p) => <Link to={`/pacotes/${p.id}`}>{p.nome}</Link> },
    {
      titulo: 'Destino',
      render: (p) => {
        const d = destinoPorId[p.destinoId]
        if (!d) return 'Destino removido'
        return (
          <span className="destino-celula">
            {d.bandeiraUrl && <img className="bandeira" src={d.bandeiraUrl} alt="" />}
            {d.cidade}, {d.pais}
          </span>
        )
      },
    },
    { titulo: 'Período', render: (p) => `${formatarData(p.dataInicio)} a ${formatarData(p.dataFim)}` },
    { titulo: 'Duração', render: (p) => descreverDuracao(calcularDuracao(p.dataInicio, p.dataFim)) },
    { titulo: 'Preço', render: (p) => formatarMoeda(p.preco) },
    {
      titulo: 'Ações',
      render: (p) => (
        <div className="acoes">
          <Link className="botao secundario" to={`/pacotes/${p.id}`} aria-label={`Ver ${p.nome}`}>
            Ver
          </Link>
          <Link className="botao secundario" to={`/pacotes/${p.id}/editar`} aria-label={`Editar ${p.nome}`}>
            Editar
          </Link>
          <button type="button" className="perigo" onClick={() => setParaExcluir(p)} aria-label={`Excluir ${p.nome}`}>
            Excluir
          </button>
        </div>
      ),
    },
  ]

  return (
    <section>
      <div className="titulo-pagina">
        <h1>Pacotes</h1>
        <Link className="botao" to="/pacotes/novo">
          Novo pacote
        </Link>
      </div>

      <Alerta tipo="sucesso" onFechar={fecharMensagem}>
        {mensagem}
      </Alerta>

      <div className="filtros filtros-pacotes" role="search">
        <Campo
          label="Pesquisar"
          type="search"
          placeholder="Pacote, cidade ou país"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <Campo label="Destino" como="select" value={destinoId} onChange={(e) => setDestinoId(e.target.value)}>
          <option value="">Todos</option>
          {destinos.map((d) => (
            <option key={d.id} value={d.id}>
              {d.cidade} – {d.pais}
            </option>
          ))}
        </Campo>
        <Campo
          label="Preço até (R$)"
          type="number"
          min="0"
          step="100"
          inputMode="decimal"
          value={precoMaximo}
          onChange={(e) => setPrecoMaximo(e.target.value)}
        />
        <Campo label="Viagem a partir de" type="date" value={aPartirDe} onChange={(e) => setAPartirDe(e.target.value)} />
      </div>
      {temFiltro && (
        <button type="button" className="secundario limpar-filtros" onClick={limparFiltros}>
          Limpar filtros
        </button>
      )}

      <p className="contagem" aria-live="polite">
        {filtrados.length} de {pacotes.length} pacote(s)
      </p>

      <Tabela
        legenda="Lista de pacotes"
        colunas={colunas}
        itens={filtrados}
        vazio={pacotes.length ? 'Nenhum pacote corresponde aos filtros.' : 'Nenhum pacote cadastrado ainda.'}
      />

      <ConfirmarDialogo
        aberto={!!paraExcluir}
        titulo="Excluir pacote"
        mensagem={`Tem certeza que deseja excluir "${paraExcluir?.nome}"? Esta ação não pode ser desfeita.`}
        textoConfirmar="Excluir"
        onConfirmar={confirmarExclusao}
        onCancelar={() => setParaExcluir(null)}
      />
    </section>
  )
}
