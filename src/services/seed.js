import { listarItens, novoId, salvarItens } from './storage'
import { hoje, somarDias } from '../interfaces/pacote'

// Dados FICTÍCIOS para a demonstração. Só são gravados se a coleção ainda não existir
// no LocalStorage (apagar uma coleção inteira e recarregar a página recria os exemplos).
const CLIENTES = [
  {
    nome: 'Mariana Fictícia Souza',
    email: 'mariana.ficticia@exemplo.com',
    telefone: '(48) 99999-0001',
    cep: '88801-000',
    logradouro: 'Avenida Centenário',
    numero: '100',
    complemento: '',
    bairro: 'Centro',
    cidade: 'Criciúma',
    uf: 'SC',
  },
  {
    nome: 'Carlos Exemplo Lima',
    email: 'carlos.exemplo@exemplo.com',
    telefone: '(11) 98888-0002',
    cep: '01310-100',
    logradouro: 'Avenida Paulista',
    numero: '1000',
    complemento: 'Apto 12',
    bairro: 'Bela Vista',
    cidade: 'São Paulo',
    uf: 'SP',
  },
  {
    nome: 'Ana Teste Pereira',
    email: 'ana.teste@exemplo.com',
    telefone: '(21) 3333-0003',
    cep: '22070-011',
    logradouro: 'Avenida Atlântica',
    numero: '500',
    complemento: '',
    bairro: 'Copacabana',
    cidade: 'Rio de Janeiro',
    uf: 'RJ',
  },
]

// Destinos com ids fixos para os pacotes de exemplo poderem apontar para eles.
// Dados reais de país/moeda/bandeira (como viriam da REST Countries) e coordenadas da cidade.
const bandeira = (codigo) => 'https://flags.restcountries.com/v5/svg/' + codigo + '.svg'

const DESTINOS = [
  {
    id: 'destino-paris',
    cidade: 'Paris',
    pais: 'França',
    paisCodigo: 'FR',
    capital: 'Paris',
    moedaCodigo: 'EUR',
    moedaNome: 'Euro',
    moedaSimbolo: '€',
    bandeiraUrl: bandeira('fr'),
    latitude: 48.85341,
    longitude: 2.3488,
  },
  {
    id: 'destino-buenos-aires',
    cidade: 'Buenos Aires',
    pais: 'Argentina',
    paisCodigo: 'AR',
    capital: 'Buenos Aires',
    moedaCodigo: 'ARS',
    moedaNome: 'Argentine peso',
    moedaSimbolo: '$',
    bandeiraUrl: bandeira('ar'),
    latitude: -34.61315,
    longitude: -58.37723,
  },
  {
    id: 'destino-lisboa',
    cidade: 'Lisboa',
    pais: 'Portugal',
    paisCodigo: 'PT',
    capital: 'Lisbon',
    moedaCodigo: 'EUR',
    moedaNome: 'Euro',
    moedaSimbolo: '€',
    bandeiraUrl: bandeira('pt'),
    latitude: 38.71667,
    longitude: -9.13333,
  },
  {
    id: 'destino-kyoto',
    cidade: 'Kyoto',
    pais: 'Japão',
    paisCodigo: 'JP',
    capital: 'Tokyo',
    moedaCodigo: 'JPY',
    moedaNome: 'Japanese yen',
    moedaSimbolo: '¥',
    bandeiraUrl: bandeira('jp'),
    latitude: 35.02107,
    longitude: 135.75385,
  },
]

// Pacotes de exemplo com datas a partir de hoje, para estarem sempre no futuro
const pacotesExemplo = () => {
  const dataHoje = hoje()
  return [
    {
      nome: 'Paris Clássica',
      destinoId: 'destino-paris',
      dataInicio: somarDias(dataHoje, 30),
      dataFim: somarDias(dataHoje, 36),
      preco: 12900,
      descricao: 'Aéreo + hotel no centro, passeio pelo Sena e ingresso para o Louvre.',
    },
    {
      nome: 'Buenos Aires Gastronômica',
      destinoId: 'destino-buenos-aires',
      dataInicio: somarDias(dataHoje, 15),
      dataFim: somarDias(dataHoje, 19),
      preco: 4590,
      descricao: 'Roteiro de parrillas, show de tango e city tour.',
    },
    {
      nome: 'Lisboa e Arredores',
      destinoId: 'destino-lisboa',
      dataInicio: somarDias(dataHoje, 45),
      dataFim: somarDias(dataHoje, 54),
      preco: 10800,
      descricao: 'Lisboa, Sintra e Cascais com guia em português.',
    },
    {
      nome: 'Kyoto Tradicional',
      destinoId: 'destino-kyoto',
      dataInicio: somarDias(dataHoje, 60),
      dataFim: somarDias(dataHoje, 71),
      preco: 21500,
      descricao: 'Templos, cerimônia do chá e trem-bala até Tóquio.',
    },
  ]
}

// Só grava se a coleção ainda não existir no LocalStorage
const semearColecao = (colecao, itens) => {
  if (localStorage.getItem('travel:' + colecao) !== null) return
  // Quem não tem id fixo (ex.: clientes) ganha um id novo
  itens.forEach((item) => {
    if (!item.id) item.id = novoId()
  })
  salvarItens(colecao, itens)
}

export const semearDados = () => {
  semearColecao('clientes', CLIENTES)
  semearColecao('destinos', DESTINOS)

  // Só cria os pacotes de exemplo se os destinos de exemplo existirem
  const destinos = listarItens('destinos')
  const exemplos = pacotesExemplo().filter((p) => destinos.find((d) => d.id === p.destinoId))
  semearColecao('pacotes', exemplos)
}
