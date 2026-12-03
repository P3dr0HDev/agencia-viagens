import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import Campo from '../components/Campo'
import CampoSelect from '../components/CampoSelect'
import ConfirmarDialogo from '../components/ConfirmarDialogo'
import { MensagemContext } from '../context/MensagemContext'
import { descreverMoeda } from '../interfaces/destino'
import { useColecao } from '../services/hooks/useColecao'
import { listarItens } from '../services/storage'
import { contemTexto } from '../services/formatos'

const Destinos = () => {
  const { itens: destinos, excluir } = useColecao('destinos')
  const { mostrarMensagem, limparMensagem } = useContext(MensagemContext)

  const [busca, setBusca] = useState('')
  const [moeda, setMoeda] = useState('')
  const [paraExcluir, setParaExcluir] = useState(null)

  // Lista de moedas (sem repetir) para o filtro
  const moedas = []
  destinos.forEach((d) => {
    if (d.moedaCodigo && !moedas.includes(d.moedaCodigo)) {
      moedas.push(d.moedaCodigo)
    }
  })

  const filtrados = destinos
    .filter((d) => moeda === '' || d.moedaCodigo === moeda)
    .filter((d) => contemTexto(d.cidade, busca) || contemTexto(d.pais, busca))
    .sort((a, b) => a.cidade.localeCompare(b.cidade))

  // Não deixa excluir destino que está sendo usado em algum pacote
  const pedirExclusao = (destino) => {
    const pacotes = listarItens('pacotes').filter((p) => p.destinoId === destino.id)
    if (pacotes.length > 0) {
      mostrarMensagem(
        '"' + destino.cidade + '" está em ' + pacotes.length + ' pacote(s). Exclua ou altere esses pacotes antes.',
        'erro',
      )
      return
    }
    setParaExcluir(destino)
  }

  const confirmarExclusao = () => {
    excluir(paraExcluir.id)
    mostrarMensagem('Destino "' + paraExcluir.cidade + '" excluído.')
    setParaExcluir(null)
  }

  return (
    <section>
      <div className="titulo-pagina">
        <h1>Destinos</h1>
        <Link className="botao" to="/destinos/novo" onClick={limparMensagem}>
          Novo destino
        </Link>
      </div>

      <div className="filtros">
        <Campo
          label="Pesquisar"
          name="busca"
          type="search"
          placeholder="Cidade ou país"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <CampoSelect label="Moeda" name="filtroMoeda" value={moeda} onChange={(e) => setMoeda(e.target.value)}>
          <option value="">Todas</option>
          {moedas.map((codigo) => (
            <option key={codigo} value={codigo}>
              {codigo}
            </option>
          ))}
        </CampoSelect>
      </div>

      <p className="contagem">
        {filtrados.length} de {destinos.length} destino(s)
      </p>

      {filtrados.length === 0 ? (
        <p className="tabela-vazia">Nenhum destino encontrado.</p>
      ) : (
        <table className="tabela">
          <thead>
            <tr>
              <th>Bandeira</th>
              <th>Cidade</th>
              <th>País</th>
              <th>Moeda</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((destino) => (
              <tr key={destino.id}>
                <td data-titulo="Bandeira">
                  <img className="bandeira" src={destino.bandeiraUrl} alt={'Bandeira: ' + destino.pais} />
                </td>
                <td data-titulo="Cidade">{destino.cidade}</td>
                <td data-titulo="País">{destino.pais}</td>
                <td data-titulo="Moeda">{descreverMoeda(destino)}</td>
                <td data-titulo="Ações">
                  <div className="acoes">
                    <Link className="botao secundario" to={'/destinos/' + destino.id + '/editar'} onClick={limparMensagem}>
                      Editar
                    </Link>
                    <button type="button" className="perigo" onClick={() => pedirExclusao(destino)}>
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
        titulo="Excluir destino"
        mensagem={paraExcluir ? 'Tem certeza que deseja excluir "' + paraExcluir.cidade + '"?' : ''}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setParaExcluir(null)}
      />
    </section>
  )
}

export default Destinos
