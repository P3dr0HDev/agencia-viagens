import { Link, useParams } from 'react-router-dom'
import PrevisaoTempo from '../components/PrevisaoTempo'
import { descreverMoeda } from '../interfaces/destino'
import { calcularDuracao, descreverDuracao } from '../interfaces/pacote'
import { buscarItem } from '../services/storage'
import { formatarData, formatarMoeda } from '../services/formatos'

// Detalhe do pacote + previsão do tempo do destino (demonstração pedida no trabalho)
const PacoteDetalhe = () => {
  const { id } = useParams()
  const pacote = buscarItem('pacotes', id)

  if (!pacote) {
    return (
      <section>
        <h1>Pacote não encontrado</h1>
        <Link to="/pacotes">Voltar para a lista</Link>
      </section>
    )
  }

  const destino = buscarItem('destinos', pacote.destinoId)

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
          <dd className="preco">{formatarMoeda(pacote.preco)}</dd>
          <dt>Incluído</dt>
          <dd>{pacote.descricao || '—'}</dd>
        </dl>
      </div>

      {destino && (
        <div>
          <h2>Previsão do tempo no destino</h2>
          <PrevisaoTempo destino={destino} />
        </div>
      )}
    </section>
  )
}

export default PacoteDetalhe
