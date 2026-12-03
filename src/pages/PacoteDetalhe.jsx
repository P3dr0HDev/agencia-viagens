import { useContext, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Campo from '../components/Campo'
import CampoSelect from '../components/CampoSelect'
import ConfirmarDialogo from '../components/ConfirmarDialogo'
import PrevisaoTempo from '../components/PrevisaoTempo'
import { MensagemContext } from '../context/MensagemContext'
import { descreverMoeda } from '../interfaces/destino'
import { avisoValor, calcularDuracao, descreverDuracao, hoje } from '../interfaces/pacote'
import { temErros } from '../interfaces/validacao'
import { VENDA_VAZIA, descreverPessoas, temVagasIlimitadas, validarVenda, vagasDisponiveis, vagasVendidas } from '../interfaces/venda'
import { buscarItem, criarItem, excluirItem, listarItens } from '../services/storage'
import { formatarData, formatarMoeda } from '../services/formatos'

// Detalhe do pacote: dados, vagas, vendas e previsão do tempo do destino
const PacoteDetalhe = () => {
  const { id } = useParams()
  const { mostrarMensagem } = useContext(MensagemContext)
  const pacote = buscarItem('pacotes', id)
  const clientes = listarItens('clientes')

  // Vendas ficam em um estado para a tela atualizar ao vender ou cancelar
  const [vendas, setVendas] = useState(listarItens('vendas'))
  const [clienteId, setClienteId] = useState(VENDA_VAZIA.clienteId)
  const [pessoas, setPessoas] = useState(VENDA_VAZIA.pessoas)
  const [erros, setErros] = useState({})
  const [paraCancelar, setParaCancelar] = useState(null)

  if (!pacote) {
    return (
      <section>
        <h1>Pacote não encontrado</h1>
        <Link to="/pacotes">Voltar para a lista</Link>
      </section>
    )
  }

  const destino = buscarItem('destinos', pacote.destinoId)
  const vendidas = vagasVendidas(pacote.id, vendas)
  const disponiveis = vagasDisponiveis(pacote, vendas)
  const vendasDoPacote = vendas.filter((v) => v.pacoteId === pacote.id)
  const nomeDoCliente = (idCliente) => {
    const cliente = clientes.find((c) => c.id === idCliente)
    return cliente ? cliente.nome : 'Cliente removido'
  }

  const handleVender = (event) => {
    event.preventDefault()

    const venda = { clienteId, pessoas: Number(pessoas) }
    const novosErros = validarVenda(venda, disponiveis)
    setErros(novosErros)
    if (temErros(novosErros)) return

    criarItem('vendas', {
      pacoteId: pacote.id,
      clienteId,
      pessoas: venda.pessoas,
      valorTotal: venda.pessoas * Number(pacote.preco),
      data: hoje(),
    })
    setVendas(listarItens('vendas'))
    mostrarMensagem('Venda registrada para ' + nomeDoCliente(clienteId) + ' (' + descreverPessoas(venda.pessoas) + ').')
    setClienteId('')
    setPessoas(1)
  }

  const confirmarCancelamento = () => {
    excluirItem('vendas', paraCancelar.id)
    setVendas(listarItens('vendas'))
    mostrarMensagem('Venda de ' + nomeDoCliente(paraCancelar.clienteId) + ' excluída. As vagas voltaram a ficar disponíveis.')
    setParaCancelar(null)
  }

  return (
    <section>
      <div className="titulo-pagina">
        <h1>{pacote.nome}</h1>
        <div className="acoes">
          <Link className="botao secundario" to="/pacotes">
            Voltar
          </Link>
          <Link className="botao" to={'/pacotes/' + pacote.id + '/editar'}>
            Editar
          </Link>
        </div>
      </div>

      <div className="detalhe cartao">
        {destino ? (
          <div className="pais-selecionado">
            <img className="bandeira" src={destino.bandeiraUrl} alt={'Bandeira: ' + destino.pais} />
            <div>
              <strong>
                {destino.cidade}, {destino.pais}
              </strong>
              <br />
              Moeda local: {descreverMoeda(destino)}
            </div>
          </div>
        ) : (
          <p>O destino deste pacote foi removido.</p>
        )}

        <dl className="dados">
          <dt>Período</dt>
          <dd>
            {formatarData(pacote.dataInicio)} a {formatarData(pacote.dataFim)}
          </dd>
          <dt>Duração</dt>
          <dd>{descreverDuracao(calcularDuracao(pacote.dataInicio, pacote.dataFim))}</dd>
          <dt>Preço por pessoa</dt>
          <dd>
            <span className="preco">{formatarMoeda(pacote.preco)}*</span>
            <small className="aviso-valor">{avisoValor(pacote.origem)}</small>
          </dd>
          <dt>Vagas</dt>
          <dd>
            {temVagasIlimitadas(pacote) ? (
              <>
                <span className="selo selo-disponivel">Ilimitadas</span> {vendidas} vendida(s)
              </>
            ) : (
              <>
                {disponiveis === 0 ? (
                  <span className="selo selo-esgotado">Esgotado</span>
                ) : (
                  <span className="selo selo-disponivel">{disponiveis} disponível(is)</span>
                )}{' '}
                {vendidas} de {pacote.vagas} vendida(s)
              </>
            )}
          </dd>
          <dt>Incluído</dt>
          <dd>{pacote.descricao || '—'}</dd>
        </dl>
      </div>

      <div className="vendas">
        <h2>Vendas deste pacote</h2>

        {disponiveis > 0 ? (
          <form className="formulario-venda cartao" onSubmit={handleVender} noValidate>
            <CampoSelect
              label="Cliente"
              name="clienteId"
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              erro={erros.clienteId}
            >
              <option value="">Selecione</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </CampoSelect>
            <Campo
              label="Pessoas"
              name="pessoas"
              type="number"
              min="1"
              step="1"
              value={pessoas}
              onChange={(e) => setPessoas(e.target.value)}
              erro={erros.pessoas}
              ajuda={'Total: ' + formatarMoeda((Number(pessoas) || 0) * Number(pacote.preco))}
            />
            <button type="submit">Registrar venda</button>
          </form>
        ) : (
          <p className="tabela-vazia">Todas as vagas foram vendidas. Para vender mais, aumente as vagas em Editar.</p>
        )}

        {vendasDoPacote.length === 0 ? (
          <p className="contagem">Nenhuma venda registrada ainda.</p>
        ) : (
          <table className="tabela">
            <caption>Vendas do pacote {pacote.nome}</caption>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Pessoas</th>
                <th>Valor</th>
                <th>Data</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {vendasDoPacote.map((venda) => (
                <tr key={venda.id}>
                  <td data-titulo="Cliente">{nomeDoCliente(venda.clienteId)}</td>
                  <td data-titulo="Pessoas">{venda.pessoas}</td>
                  <td data-titulo="Valor">{formatarMoeda(venda.valorTotal)}</td>
                  <td data-titulo="Data">{formatarData(venda.data)}</td>
                  <td data-titulo="Ações">
                    <div className="acoes">
                      <button type="button" className="perigo" onClick={() => setParaCancelar(venda)}>
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {destino && (
        <div>
          <h2>Previsão do tempo no destino</h2>
          <PrevisaoTempo destino={destino} />
        </div>
      )}

      <ConfirmarDialogo
        aberto={paraCancelar !== null}
        titulo="Excluir venda"
        mensagem={paraCancelar ? 'Excluir a venda de ' + nomeDoCliente(paraCancelar.clienteId) + '? As vagas voltam a ficar disponíveis.' : ''}
        onConfirmar={confirmarCancelamento}
        onCancelar={() => setParaCancelar(null)}
      />
    </section>
  )
}

export default PacoteDetalhe
