import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import CardTuristico from '../components/CardTuristico'
import Campo from '../components/Campo'
import CampoSelect from '../components/CampoSelect'
import ConfirmarDialogo from '../components/ConfirmarDialogo'
import { MensagemContext } from '../context/MensagemContext'
import { calcularDuracao, descreverDuracao } from '../interfaces/pacote'
import { descreverVagas, vagasDisponiveis } from '../interfaces/venda'
import { useColecao } from '../services/hooks/useColecao'
import { listarItens } from '../services/storage'
import { contemTexto, formatarData, formatarMoeda } from '../services/formatos'

const Pacotes = () => {
  const { itens: pacotes, excluir } = useColecao('pacotes')
  const { mostrarMensagem, limparMensagem } = useContext(MensagemContext)
  const destinos = listarItens('destinos')
  const vendas = listarItens('vendas')

  const [busca, setBusca] = useState('')
  const [destinoId, setDestinoId] = useState('')
  const [precoMaximo, setPrecoMaximo] = useState('')
  const [aPartirDe, setAPartirDe] = useState('')
  const [situacao, setSituacao] = useState('') // '', 'disponiveis' ou 'esgotados'
  const [paraExcluir, setParaExcluir] = useState(null)
  const [visao, setVisao] = useState('tabela') // 'tabela' ou 'cards'

  // Procura o destino de um pacote pelo id
  const destinoDoPacote = (pacote) => {
    return destinos.find((d) => d.id === pacote.destinoId)
  }

  const passaNaBusca = (pacote) => {
    const destino = destinoDoPacote(pacote)
    if (contemTexto(pacote.nome, busca)) return true
    if (destino && (contemTexto(destino.cidade, busca) || contemTexto(destino.pais, busca))) return true
    return false
  }

  // Filtros combinados + ordem pela data de início
  const filtrados = pacotes
    .filter((p) => destinoId === '' || p.destinoId === destinoId)
    .filter((p) => precoMaximo === '' || Number(p.preco) <= Number(precoMaximo))
    .filter((p) => aPartirDe === '' || p.dataInicio >= aPartirDe)
    .filter((p) => {
      if (situacao === 'disponiveis') return vagasDisponiveis(p, vendas) > 0
      if (situacao === 'esgotados') return vagasDisponiveis(p, vendas) === 0
      return true
    })
    .filter(passaNaBusca)
    .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio))

  const limparFiltros = () => {
    setBusca('')
    setDestinoId('')
    setPrecoMaximo('')
    setAPartirDe('')
    setSituacao('')
  }

  // Não deixa excluir pacote que já tem venda registrada
  const pedirExclusao = (pacote) => {
    const vendasDoPacote = vendas.filter((v) => v.pacoteId === pacote.id)
    if (vendasDoPacote.length > 0) {
      mostrarMensagem(
        '"' + pacote.nome + '" tem ' + vendasDoPacote.length + ' venda(s). Exclua as vendas no detalhe do pacote antes.',
        'erro',
      )
      return
    }
    setParaExcluir(pacote)
  }

  const confirmarExclusao = () => {
    excluir(paraExcluir.id)
    mostrarMensagem('Pacote "' + paraExcluir.nome + '" excluído.')
    setParaExcluir(null)
  }

  return (
    <section>
      <div className="titulo-pagina">
        <h1>Pacotes</h1>
        <Link className="botao" to="/pacotes/novo" onClick={limparMensagem}>
          Novo pacote
        </Link>
      </div>

      <div className="filtros filtros-pacotes">
        <Campo
          label="Pesquisar"
          name="busca"
          type="search"
          placeholder="Pacote, cidade ou país"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <CampoSelect label="Destino" name="filtroDestino" value={destinoId} onChange={(e) => setDestinoId(e.target.value)}>
          <option value="">Todos</option>
          {destinos.map((d) => (
            <option key={d.id} value={d.id}>
              {d.cidade} – {d.pais}
            </option>
          ))}
        </CampoSelect>
        <Campo
          label="Preço até (R$)"
          name="precoMaximo"
          type="number"
          min="0"
          step="100"
          value={precoMaximo}
          onChange={(e) => setPrecoMaximo(e.target.value)}
        />
        <Campo
          label="Viagem a partir de"
          name="aPartirDe"
          type="date"
          value={aPartirDe}
          onChange={(e) => setAPartirDe(e.target.value)}
        />
        <CampoSelect label="Situação" name="situacao" value={situacao} onChange={(e) => setSituacao(e.target.value)}>
          <option value="">Todos</option>
          <option value="disponiveis">Com vagas</option>
          <option value="esgotados">Esgotados</option>
        </CampoSelect>
      </div>
      <button type="button" className="secundario limpar-filtros" onClick={limparFiltros}>
        Limpar filtros
      </button>

      <div className="barra-lista">
        <p className="contagem">
          {filtrados.length} de {pacotes.length} pacote(s)
        </p>

        {/* Alterna entre a tabela e os cards turísticos (desafio opcional) */}
        <div className="alternar-visao" role="group" aria-label="Forma de exibir os pacotes">
          <button type="button" aria-pressed={visao === 'tabela'} onClick={() => setVisao('tabela')}>
            Tabela
          </button>
          <button type="button" aria-pressed={visao === 'cards'} onClick={() => setVisao('cards')}>
            Cards
          </button>
        </div>
      </div>

      {filtrados.length === 0 ? (
        <p className="tabela-vazia">Nenhum pacote encontrado. Mude os filtros ou cadastre um novo pacote.</p>
      ) : visao === 'cards' ? (
        <div className="cards-turisticos">
          {filtrados.map((pacote) => (
            <CardTuristico
              key={pacote.id}
              pacote={pacote}
              destino={destinoDoPacote(pacote)}
              vagas={vagasDisponiveis(pacote, vendas)}
              onClicarLink={limparMensagem}
            />
          ))}
        </div>
      ) : (
        <table className="tabela">
          <thead>
            <tr>
              <th>Pacote</th>
              <th>Destino</th>
              <th>Período</th>
              <th>Duração</th>
              <th>Preço</th>
              <th>Vagas</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((pacote) => {
              const destino = destinoDoPacote(pacote)
              return (
                <tr key={pacote.id}>
                  <td data-titulo="Pacote">
                    <Link to={'/pacotes/' + pacote.id} onClick={limparMensagem}>
                      {pacote.nome}
                    </Link>
                  </td>
                  <td data-titulo="Destino">
                    {destino ? (
                      <span className="destino-celula">
                        <img className="bandeira" src={destino.bandeiraUrl} alt="" />
                        {destino.cidade}, {destino.pais}
                      </span>
                    ) : (
                      'Destino removido'
                    )}
                  </td>
                  <td data-titulo="Período">
                    {formatarData(pacote.dataInicio)} a {formatarData(pacote.dataFim)}
                  </td>
                  <td data-titulo="Duração">{descreverDuracao(calcularDuracao(pacote.dataInicio, pacote.dataFim))}</td>
                  <td data-titulo="Preço">
                    {formatarMoeda(pacote.preco)}*
                    <small className="aviso-valor">saindo de {pacote.origem}</small>
                  </td>
                  <td data-titulo="Vagas">
                    {vagasDisponiveis(pacote, vendas) === 0 ? (
                      <span className="selo selo-esgotado">Esgotado</span>
                    ) : (
                      descreverVagas(pacote, vendas)
                    )}
                  </td>
                  <td data-titulo="Ações">
                    <div className="acoes">
                      <Link className="botao secundario" to={'/pacotes/' + pacote.id} onClick={limparMensagem}>
                        Ver
                      </Link>
                      <Link className="botao secundario" to={'/pacotes/' + pacote.id + '/editar'} onClick={limparMensagem}>
                        Editar
                      </Link>
                      <button type="button" className="perigo" onClick={() => pedirExclusao(pacote)}>
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {filtrados.length > 0 && (
        <p className="aviso-valor">* Valor por pessoa saindo da cidade indicada em cada pacote. Para outras localizações, consultar valor.</p>
      )}

      <ConfirmarDialogo
        aberto={paraExcluir !== null}
        titulo="Excluir pacote"
        mensagem={paraExcluir ? 'Tem certeza que deseja excluir "' + paraExcluir.nome + '"?' : ''}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setParaExcluir(null)}
      />
    </section>
  )
}

export default Pacotes
