import { Link, useParams } from 'react-router-dom'
import PrevisaoTempo from '../components/PrevisaoTempo'
import { calcularDuracao, descreverDuracao } from '../interfaces/pacote'
import { descreverMoeda } from '../interfaces/destino'
import { buscarPorId } from '../services/storage'
import { formatarData, formatarMoeda } from '../services/formatos'

// Detalhe do pacote com a previsão do tempo do destino (demonstração exigida no PDF).
export default function PacoteDetalhe() {
  const { id } = useParams()
  const pacote = buscarPorId('pacotes', id)
  const destino = pacote ? buscarPorId('destinos', pacote.destinoId) : null

  if (!pacote) {
    return (
      <section>
        <h1>Pacote não encontrado</h1>
        <Link to="/pacotes">Voltar para a lista</Link>
      </section>
    )
  }

  return (
    <section>
      <div className="titulo-pagina">
        <h1>{pacote.nome}</h1>
        <div className="acoes">
          <Link className="botao secundario" to="/pacotes">
            Voltar
          </Link>
          <Link className="botao" to={`/pacotes/${pacote.id}/editar`}>
            Editar
          </Link>
        </div>
      </div>

      <div className="detalhe cartao">
        {destino ? (
          <div className="pais-selecionado">
            {destino.bandeiraUrl && <img className="bandeira" src={destino.bandeiraUrl} alt={`Bandeira: ${destino.pais}`} />}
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
          {pacote.descricao && (
            <>
              <dt>Incluído</dt>
              <dd>{pacote.descricao}</dd>
            </>
          )}
        </dl>
      </div>

      {destino && (
        <>
          <h2>Previsão do tempo no destino</h2>
          <PrevisaoTempo destino={destino} />
        </>
      )}
    </section>
  )
}
