import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Campo from '../components/Campo'
import ConfirmarDialogo from '../components/ConfirmarDialogo'
import Tabela from '../components/Tabela'
import { useColecao } from '../services/hooks/useColecao'
import { normalizar } from '../services/formatos'

export default function Clientes() {
  const { itens: clientes, excluir } = useColecao('clientes')
  const location = useLocation()
  const navigate = useNavigate()

  // Mensagem de sucesso vinda do formulário (via state da navegação).
  const [mensagem, setMensagem] = useState(location.state?.mensagem || '')
  const [busca, setBusca] = useState('')
  const [uf, setUf] = useState('')
  const [paraExcluir, setParaExcluir] = useState(null)

  // UFs presentes nos cadastros, para o filtro.
  const ufs = useMemo(() => [...new Set(clientes.map((c) => c.uf))].sort(), [clientes])

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim())
    return clientes
      .filter((c) => !uf || c.uf === uf)
      .filter((c) => !termo || [c.nome, c.email, c.telefone, c.cidade].some((v) => normalizar(v).includes(termo)))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  }, [clientes, busca, uf])

  function fecharMensagem() {
    setMensagem('')
    navigate(location.pathname, { replace: true, state: null })
  }

  function confirmarExclusao() {
    excluir(paraExcluir.id)
    setMensagem(`Cliente "${paraExcluir.nome}" excluído.`)
    setParaExcluir(null)
  }

  const colunas = [
    { titulo: 'Nome', campo: 'nome' },
    { titulo: 'E-mail', campo: 'email' },
    { titulo: 'Telefone', campo: 'telefone' },
    { titulo: 'Cidade/UF', render: (c) => `${c.cidade}/${c.uf}` },
    {
      titulo: 'Ações',
      render: (c) => (
        <div className="acoes">
          <Link className="botao secundario" to={`/clientes/${c.id}/editar`} aria-label={`Editar ${c.nome}`}>
            Editar
          </Link>
          <button type="button" className="perigo" onClick={() => setParaExcluir(c)} aria-label={`Excluir ${c.nome}`}>
            Excluir
          </button>
        </div>
      ),
    },
  ]

  return (
    <section>
      <div className="titulo-pagina">
        <h1>Clientes</h1>
        <Link className="botao" to="/clientes/novo">
          Novo cliente
        </Link>
      </div>

      <Alerta tipo="sucesso" onFechar={fecharMensagem}>
        {mensagem}
      </Alerta>

      <div className="filtros" role="search">
        <Campo
          label="Pesquisar"
          type="search"
          placeholder="Nome, e-mail, telefone ou cidade"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <Campo label="UF" como="select" value={uf} onChange={(e) => setUf(e.target.value)}>
          <option value="">Todas</option>
          {ufs.map((sigla) => (
            <option key={sigla} value={sigla}>
              {sigla}
            </option>
          ))}
        </Campo>
      </div>

      <p className="contagem" aria-live="polite">
        {filtrados.length} de {clientes.length} cliente(s)
      </p>

      <Tabela
        legenda="Lista de clientes"
        colunas={colunas}
        itens={filtrados}
        vazio={clientes.length ? 'Nenhum cliente corresponde à pesquisa.' : 'Nenhum cliente cadastrado ainda.'}
      />

      <ConfirmarDialogo
        aberto={!!paraExcluir}
        titulo="Excluir cliente"
        mensagem={`Tem certeza que deseja excluir "${paraExcluir?.nome}"? Esta ação não pode ser desfeita.`}
        textoConfirmar="Excluir"
        onConfirmar={confirmarExclusao}
        onCancelar={() => setParaExcluir(null)}
      />
    </section>
  )
}
