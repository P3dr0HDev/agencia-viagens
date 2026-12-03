import { Link } from 'react-router-dom'
import { hoje } from '../interfaces/pacote'
import { listarItens } from '../services/storage'
import { formatarData, formatarMoeda } from '../services/formatos'
import Icone from './Icone'

const UM_DIA = 24 * 60 * 60 * 1000

// Quantos dias faltam até a data (texto "AAAA-MM-DD")
const diasAte = (data) => {
  return Math.round((new Date(data + 'T12:00:00') - new Date(hoje() + 'T12:00:00')) / UM_DIA)
}

const descreverEmbarque = (dias) => {
  if (dias === 0) return 'Embarca hoje'
  if (dias === 1) return 'Embarca amanhã'
  return 'Em ' + dias + ' dias'
}

// Quadro no estilo do painel de embarque do aeroporto, com os próximos pacotes.
// "comLinks" liga cada linha ao detalhe do pacote (só faz sentido depois do login).
const QuadroPartidas = ({ limite = 5, comLinks = true, titulo = 'Próximas partidas' }) => {
  const destinos = listarItens('destinos')
  const proximos = listarItens('pacotes')
    .filter((p) => p.dataInicio >= hoje())
    .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio))
    .slice(0, limite)

  return (
    <section className="quadro" aria-labelledby="quadro-titulo">
      <h2 id="quadro-titulo" className="quadro-titulo">
        <Icone nome="partidas" tamanho={22} />
        {titulo}
      </h2>

      {proximos.length === 0 ? (
        <p className="quadro-vazio">Nenhum pacote com saída marcada. Cadastre um pacote para ele aparecer aqui.</p>
      ) : (
        <ol className="quadro-lista">
          {proximos.map((pacote) => {
            const destino = destinos.find((d) => d.id === pacote.destinoId)
            const dias = diasAte(pacote.dataInicio)
            const conteudo = (
              <>
                <span className="quadro-data">{formatarData(pacote.dataInicio).slice(0, 5)}</span>
                <span className="quadro-destino">
                  <span className="quadro-cidade">{destino ? destino.cidade : 'Destino removido'}</span>
                  <span className="quadro-pacote">{pacote.nome}</span>
                </span>
                <span className="quadro-preco">{formatarMoeda(pacote.preco)}</span>
                <span className={'quadro-status' + (dias <= 7 ? ' quadro-status-perto' : '')}>
                  {descreverEmbarque(dias)}
                </span>
              </>
            )
            return (
              <li key={pacote.id}>
                {comLinks ? (
                  <Link className="quadro-linha" to={'/pacotes/' + pacote.id}>
                    {conteudo}
                  </Link>
                ) : (
                  <div className="quadro-linha">{conteudo}</div>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

export default QuadroPartidas
