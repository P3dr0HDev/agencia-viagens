import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Campo from '../components/Campo'
import ConfirmarDialogo from '../components/ConfirmarDialogo'
import Tabela from '../components/Tabela'
import { descreverMoeda } from '../interfaces/destino'
import { useColecao } from '../services/hooks/useColecao'
import { listar } from '../services/storage'
import { normalizar } from '../services/formatos'

export default function Destinos() {
  const { itens: destinos, excluir } = useColecao('destinos')
  const location = useLocation()
  const navigate = useNavigate()

  const [mensagem, setMensagem] = useState(location.state?.mensagem || '')
  const [erro, setErro] = useState('')
  const [busca, setBusca] = useState('')
  const [moeda, setMoeda] = useState('')
  const [paraExcluir, setParaExcluir] = useState(null)

  const moedas = useMemo(
    () => [...new Set(destinos.map((d) => d.moedaCodigo).filter(Boolean))].sort(),
    [destinos],
  )

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim())
    return destinos
      .filter((d) => !moeda || d.moedaCodigo === moeda)
      .filter((d) => !termo || [d.cidade, d.pais].some((v) => normalizar(v).includes(termo)))
      .sort((a, b) => a.cidade.localeCompare(b.cidade, 'pt-BR'))
  }, [destinos, busca, moeda])

  function fecharMensagem() {
    setMensagem('')
    navigate(location.pathname, { replace: true, state: null })
  }

  // Não deixa excluir destino usado em algum pacote (integridade dos dados).
  function pedirExclusao(destino) {
    setMensagem('')
    const emUso = listar('pacotes').filter((p) => p.destinoId === destino.id).length
    if (emUso) {
      setErro(`"${destino.cidade}" está em ${emUso} pacote(s). Exclua ou altere esses pacotes antes.`)
      return
    }
    setErro('')
    setParaExcluir(destino)
  }

  function confirmarExclusao() {
    excluir(paraExcluir.id)
    setMensagem(`Destino "${paraExcluir.cidade}" excluído.`)
    setParaExcluir(null)
  }

  const colunas = [
    {
      titulo: 'Bandeira',
      render: (d) =>
        d.bandeiraUrl ? <img className="bandeira" src={d.bandeiraUrl} alt={`Bandeira: ${d.pais}`} /> : '—',
    },
    { titulo: 'Cidade', campo: 'cidade' },
    { titulo: 'País', campo: 'pais' },
    { titulo: 'Moeda', render: descreverMoeda },
    {
      titulo: 'Ações',
      render: (d) => (
        <div className="acoes">
          <Link className="botao secundario" to={`/destinos/${d.id}/editar`} aria-label={`Editar ${d.cidade}`}>
            Editar
          </Link>
          <button type="button" className="perigo" onClick={() => pedirExclusao(d)} aria-label={`Excluir ${d.cidade}`}>
            Excluir
          </button>
        </div>
      ),
    },
  ]

  return (
    <section>
      <div className="titulo-pagina">
        <h1>Destinos</h1>
        <Link className="botao" to="/destinos/novo">
          Novo destino
        </Link>
      </div>

      <Alerta tipo="sucesso" onFechar={fecharMensagem}>
        {mensagem}
      </Alerta>
      <Alerta tipo="erro" onFechar={() => setErro('')}>
        {erro}
      </Alerta>

      <div className="filtros" role="search">
        <Campo
          label="Pesquisar"
          type="search"
          placeholder="Cidade ou país"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <Campo label="Moeda" como="select" value={moeda} onChange={(e) => setMoeda(e.target.value)}>
          <option value="">Todas</option>
          {moedas.map((codigo) => (
            <option key={codigo} value={codigo}>
              {codigo}
            </option>
          ))}
        </Campo>
      </div>

      <p className="contagem" aria-live="polite">
        {filtrados.length} de {destinos.length} destino(s)
      </p>

      <Tabela
        legenda="Lista de destinos"
        colunas={colunas}
        itens={filtrados}
        vazio={destinos.length ? 'Nenhum destino corresponde à pesquisa.' : 'Nenhum destino cadastrado ainda.'}
      />

      <ConfirmarDialogo
        aberto={!!paraExcluir}
        titulo="Excluir destino"
        mensagem={`Tem certeza que deseja excluir "${paraExcluir?.cidade}"? Esta ação não pode ser desfeita.`}
        textoConfirmar="Excluir"
        onConfirmar={confirmarExclusao}
        onCancelar={() => setParaExcluir(null)}
      />
    </section>
  )
}
