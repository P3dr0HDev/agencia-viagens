import axios from 'axios'

// REST Countries v5: precisa de uma chave (VITE_RESTCOUNTRIES_KEY no .env)
// e de "localhost" liberado nas origens da chave, no painel do site.
const CHAVE = (import.meta.env.VITE_RESTCOUNTRIES_KEY || '').trim()

const restCountries = axios.create({
  baseURL: import.meta.env.VITE_RESTCOUNTRIES_URL,
  headers: { Authorization: 'Bearer ' + CHAVE },
})

// Campos que pedimos para a API (assim a resposta vem menor)
const CAMPOS = 'names.common,names.translations.por,codes.alpha_2,currencies,flag.url_svg,capitals.name'

// Transforma o país no formato da API no formato do nosso cadastro de destinos
const converterPais = (item) => {
  let nome = item.names.common
  if (item.names.translations && item.names.translations.por) {
    nome = item.names.translations.por.common
  }

  let moeda = { code: '', name: '', symbol: '' }
  if (item.currencies && item.currencies.length > 0) {
    moeda = item.currencies[0]
  }

  let capital = ''
  if (item.capitals && item.capitals.length > 0) {
    capital = item.capitals[0].name
  }

  return {
    pais: nome,
    paisCodigo: item.codes.alpha_2,
    capital: capital,
    moedaCodigo: moeda.code,
    moedaNome: moeda.name,
    moedaSimbolo: moeda.symbol,
    bandeiraUrl: item.flag.url_svg,
  }
}

// Pesquisa países pelo nome (em português ou inglês) e devolve até 10
export const buscarPaises = async (nome) => {
  const resposta = await restCountries.get('', {
    params: { q: nome, response_fields: CAMPOS, limit: 100 },
  })
  const paises = resposta.data.data.objects.map(converterPais)

  // A API também procura o texto em outros campos (ex.: "fra" na moeda "Franc").
  // Por isso mostramos primeiro os países cujo NOME contém o que foi digitado.
  const busca = nome.trim().toLowerCase()
  const peloNome = paises.filter((pais) => pais.pais.toLowerCase().includes(busca))

  if (peloNome.length > 0) {
    return peloNome.slice(0, 10)
  }
  return paises.slice(0, 10)
}

// Mensagem amigável para cada tipo de erro da REST Countries
export const mensagemErroPaises = (erro) => {
  if (!erro.response) return 'Sem conexão com a REST Countries. Tente novamente.'
  if (erro.response.status === 401 && CHAVE === '') {
    return 'Falta a chave da REST Countries: preencha VITE_RESTCOUNTRIES_KEY no .env e reinicie o npm run dev.'
  }
  if (erro.response.status === 401) return 'Chave da REST Countries inválida (confira o .env).'
  if (erro.response.status === 403) return 'Endereço não liberado na chave da REST Countries ou limite mensal atingido.'
  if (erro.response.status === 429) return 'Muitas consultas seguidas. Aguarde alguns segundos.'
  return 'Não foi possível consultar a REST Countries agora.'
}
