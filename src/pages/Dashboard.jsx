import { useContext } from 'react'
import { Link } from 'react-router-dom'
import Icone from '../components/Icone'
import QuadroPartidas from '../components/QuadroPartidas'
import { AuthContext } from '../context/AuthContext'
import { hoje } from '../interfaces/pacote'
import { descreverPessoas, temVagasIlimitadas, vagasDisponiveis } from '../interfaces/venda'
import { formatarData, formatarMoeda } from '../services/formatos'
import { listarItens } from '../services/storage'

// Saudação de acordo com a hora do dia
const saudacao = () => {
  const hora = new Date().getHours()
  if (hora < 12) return 'Bom dia'
  if (hora < 18) return 'Boa tarde'
  return 'Boa noite'
}

const plural = (quantidade, singular, pluralTexto) => quantidade + ' ' + (quantidade === 1 ? singular : pluralTexto)

const Dashboard = () => {
  const { usuario } = useContext(AuthContext)
  const primeiroNome = usuario.nome.split(' ')[0]

  const clientes = listarItens('clientes')
  const pacotes = listarItens('pacotes')
  const vendas = listarItens('vendas')

  // Clientes: total e quantos já compraram
  const compradores = new Set(vendas.map((v) => v.clienteId)).size

  // Pacotes vendidos: vendas, pessoas e receita
  const pacotesVendidos = new Set(vendas.map((v) => v.pacoteId)).size
  const pessoasVendidas = vendas.reduce((total, v) => total + v.pessoas, 0)
  const receita = vendas.reduce((total, v) => total + Number(v.valorTotal), 0)

  // Pacotes disponíveis: ainda não partiram e têm vaga
  const futuros = pacotes.filter((p) => p.dataInicio >= hoje())
  const disponiveis = futuros.filter((p) => vagasDisponiveis(p, vendas) > 0)
  const ilimitados = disponiveis.filter(temVagasIlimitadas).length
  const vagasAbertas = disponiveis
    .filter((p) => !temVagasIlimitadas(p))
    .reduce((total, p) => total + vagasDisponiveis(p, vendas), 0)
  const esgotados = futuros.length - disponiveis.length

  const ultimasVendas = [...vendas].sort((a, b) => (a.data < b.data ? 1 : -1)).slice(0, 5)
  const nomeCliente = (id) => clientes.find((c) => c.id === id)?.nome || 'Cliente removido'
  const nomePacote = (id) => pacotes.find((p) => p.id === id)?.nome || 'Pacote removido'

  const indicadores = [
    {
      id: 'clientes',
      icone: 'clientes',
      titulo: 'Clientes',
      numero: clientes.length,
      detalhe: plural(compradores, 'já comprou', 'já compraram') + ' algum pacote',
      link: { para: '/clientes', texto: 'Ver clientes' },
    },
    {
      id: 'vendidos',
      icone: 'partidas',
      titulo: 'Pacotes vendidos',
      numero: pacotesVendidos,
      detalhe: plural(vendas.length, 'venda', 'vendas') + ' (' + descreverPessoas(pessoasVendidas) + '), ' + formatarMoeda(receita) + ' em receita',
      link: { para: '/pacotes', texto: 'Ver pacotes' },
    },
    {
      id: 'disponiveis',
      icone: 'pacotes',
      titulo: 'Pacotes disponíveis',
      numero: disponiveis.length,
      detalhe:
        plural(vagasAbertas, 'vaga aberta', 'vagas abertas') +
        (ilimitados > 0 ? ' + ' + plural(ilimitados, 'pacote ilimitado', 'pacotes ilimitados') : '') +
        (esgotados > 0 ? ', ' + plural(esgotados, 'esgotado', 'esgotados') : ''),
      link: { para: '/pacotes', texto: 'Vender um pacote' },
    },
  ]

  return (
    <section className="painel">
      <h1>
        {saudacao()}, {primeiroNome}.
      </h1>

      <ul className="indicadores">
        {indicadores.map((item) => (
          <li key={item.id} className={'indicador indicador-' + item.id}>
            <span className="resumo-icone">
              <Icone nome={item.icone} tamanho={22} />
            </span>
            <h2 className="indicador-titulo">{item.titulo}</h2>
            <p className="indicador-numero">{item.numero}</p>
            <p className="indicador-detalhe">{item.detalhe}</p>
            <Link className="indicador-link" to={item.link.para}>
              {item.link.texto}
            </Link>
          </li>
        ))}
      </ul>

      <QuadroPartidas limite={6} />

      <div className="cartao ultimas-vendas">
        <h2>Últimas vendas</h2>
        {ultimasVendas.length === 0 ? (
          <p className="contagem">
            Nenhuma venda ainda. Abra um pacote em <Link to="/pacotes">Pacotes</Link> para registrar a primeira.
          </p>
        ) : (
          <table className="tabela">
            <caption className="visualmente-oculto">Cinco vendas mais recentes</caption>
            <thead>
              <tr>
                <th>Data</th>
                <th>Cliente</th>
                <th>Pacote</th>
                <th>Pessoas</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {ultimasVendas.map((venda) => (
                <tr key={venda.id}>
                  <td data-titulo="Data">{formatarData(venda.data)}</td>
                  <td data-titulo="Cliente">{nomeCliente(venda.clienteId)}</td>
                  <td data-titulo="Pacote">
                    <Link to={'/pacotes/' + venda.pacoteId}>{nomePacote(venda.pacoteId)}</Link>
                  </td>
                  <td data-titulo="Pessoas">{venda.pessoas}</td>
                  <td data-titulo="Valor">{formatarMoeda(venda.valorTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}

export default Dashboard
