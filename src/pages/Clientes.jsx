import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import Campo from '../components/Campo'
import CampoSelect from '../components/CampoSelect'
import ConfirmarDialogo from '../components/ConfirmarDialogo'
import { MensagemContext } from '../context/MensagemContext'
import { UFS } from '../interfaces/cliente'
import { useColecao } from '../services/hooks/useColecao'
import { listarItens } from '../services/storage'
import { contemTexto } from '../services/formatos'

const Clientes = () => {
  const { itens: clientes, excluir } = useColecao('clientes')
  const { mostrarMensagem, limparMensagem } = useContext(MensagemContext)

  const [busca, setBusca] = useState('')
  const [uf, setUf] = useState('')
  const [paraExcluir, setParaExcluir] = useState(null)

  // Pesquisa + filtro por UF + ordem alfabética
  const filtrados = clientes
    .filter((c) => uf === '' || c.uf === uf)
    .filter((c) => contemTexto(c.nome, busca) || contemTexto(c.email, busca) || contemTexto(c.cidade, busca))
    .sort((a, b) => a.nome.localeCompare(b.nome))

  // Não deixa excluir cliente que comprou algum pacote
  const pedirExclusao = (cliente) => {
    const compras = listarItens('vendas').filter((v) => v.clienteId === cliente.id)
    if (compras.length > 0) {
      mostrarMensagem(
        '"' + cliente.nome + '" tem ' + compras.length + ' compra(s) registrada(s). Exclua essas vendas antes.',
        'erro',
      )
      return
    }
    setParaExcluir(cliente)
  }

  const confirmarExclusao = () => {
    excluir(paraExcluir.id)
    mostrarMensagem('Cliente "' + paraExcluir.nome + '" excluído.')
    setParaExcluir(null)
  }

  return (
    <section>
      <div className="titulo-pagina">
        <h1>Clientes</h1>
        <Link className="botao" to="/clientes/novo" onClick={limparMensagem}>
          Novo cliente
        </Link>
      </div>

      <div className="filtros">
        <Campo
          label="Pesquisar"
          name="busca"
          type="search"
          placeholder="Nome, e-mail ou cidade"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <CampoSelect label="UF" name="filtroUf" value={uf} onChange={(e) => setUf(e.target.value)}>
          <option value="">Todas</option>
          {UFS.map((sigla) => (
            <option key={sigla} value={sigla}>
              {sigla}
            </option>
          ))}
        </CampoSelect>
      </div>

      <p className="contagem">
        {filtrados.length} de {clientes.length} cliente(s)
      </p>

      {filtrados.length === 0 ? (
        <p className="tabela-vazia">Nenhum cliente encontrado.</p>
      ) : (
        <table className="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Telefone</th>
              <th>Cidade/UF</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((cliente) => (
              <tr key={cliente.id}>
                <td data-titulo="Nome">{cliente.nome}</td>
                <td data-titulo="E-mail">{cliente.email}</td>
                <td data-titulo="Telefone">{cliente.telefone}</td>
                <td data-titulo="Cidade/UF">
                  {cliente.cidade}/{cliente.uf}
                </td>
                <td data-titulo="Ações">
                  <div className="acoes">
                    <Link className="botao secundario" to={'/clientes/' + cliente.id + '/editar'} onClick={limparMensagem}>
                      Editar
                    </Link>
                    <button type="button" className="perigo" onClick={() => pedirExclusao(cliente)}>
                      Excluir
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ConfirmarDialogo
        aberto={paraExcluir !== null}
        titulo="Excluir cliente"
        mensagem={paraExcluir ? 'Tem certeza que deseja excluir "' + paraExcluir.nome + '"?' : ''}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setParaExcluir(null)}
      />
    </section>
  )
}

export default Clientes
