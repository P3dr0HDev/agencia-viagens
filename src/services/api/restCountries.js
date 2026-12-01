import axios from 'axios'
import { normalizar } from '../formatos'

// REST Countries v5: exige chave (VITE_RESTCOUNTRIES_KEY no .env) com "localhost"
// liberado nas origens CORS da chave, no painel https://restcountries.com/api-keys.
const restCountries = axios.create({
  baseURL: import.meta.env.VITE_RESTCOUNTRIES_URL || 'https://api.restcountries.com/countries/v5',
  timeout: 10000,
  headers: { Authorization: `Bearer ${import.meta.env.VITE_RESTCOUNTRIES_KEY || ''}` },
})

// Só pedimos os campos que usamos.
const CAMPOS = [
  'names.common',
  'names.translations.por',
  'codes.alpha_2',
  'currencies',
  'flag.url_svg',
  'flag.url_png',
  'flag.description',
  'capitals.name',
  'capitals.coordinates',
  'coordinates',
].join(',')

// Converte o formato da API para o formato usado no cadastro de destinos.
function paraPais(item) {
  const moeda = item.currencies?.[0] || {}
  const capital = item.capitals?.[0]
  const nome = item.names?.translations?.por?.common || item.names?.common || ''
  return {
    pais: nome,
    paisCodigo: item.codes?.alpha_2 || '',
    capital: capital?.name || '',
    moedaCodigo: moeda.code || '',
    moedaNome: moeda.name || '',
    moedaSimbolo: moeda.symbol || '',
    bandeiraUrl: item.flag?.url_svg || item.flag?.url_png || '',
    bandeiraAlt: `Bandeira de ${nome}`,
    latitude: capital?.coordinates?.lat ?? item.coordinates?.lat ?? null,
    longitude: capital?.coordinates?.lng ?? item.coordinates?.lng ?? null,
  }
}

function mensagemDeErro(erro) {
  const status = erro.response?.status
  if (!import.meta.env.VITE_RESTCOUNTRIES_KEY || status === 401) {
    return 'Chave da REST Countries ausente ou inválida (VITE_RESTCOUNTRIES_KEY no .env).'
  }
  if (erro.response?.data?.errors?.[0]?.code === 'general.origin_not_allowed') {
    return 'Este endereço não está liberado na chave da REST Countries (adicione "localhost" no painel).'
  }
  if (status === 429) return 'Muitas consultas seguidas. Aguarde alguns segundos.'
  if (status === 403) return 'Limite mensal da REST Countries atingido.'
  return 'Não foi possível consultar a REST Countries.'
}

// Pesquisa países pelo nome (a busca "q" também cobre as traduções, ex.: "Alemanha").
export async function buscarPaises(nome) {
  const termo = nome.trim()
  if (termo.length < 2) {
    throw new Error('Digite pelo menos 2 letras do país.')
  }

  try {
    // A busca "q" também encontra o termo em outros campos (ex.: "fra" na moeda "Franc")
    // e devolve em ordem alfabética. Pedimos até 100 e ordenamos pela semelhança do NOME.
    const { data } = await restCountries.get('', {
      params: { q: termo, response_fields: CAMPOS, limit: 100 },
    })
    const objetos = data.data?.objects || []
    if (!objetos.length) throw new Error('Nenhum país encontrado com esse nome.')

    const alvo = normalizar(termo)
    const relevancia = (item) => {
      const nomes = [item.names?.translations?.por?.common, item.names?.common].map((n) => normalizar(n || ''))
      if (nomes.some((n) => n === alvo)) return 0
      if (nomes.some((n) => n.startsWith(alvo))) return 1
      if (nomes.some((n) => n.includes(alvo))) return 2
      return 3
    }

    return objetos
      .map((item) => ({ item, nota: relevancia(item) }))
      .sort((a, b) => a.nota - b.nota) // sort estável: mantém a ordem alfabética no empate
      .slice(0, 10)
      .map(({ item }) => paraPais(item))
  } catch (erro) {
    if (!erro.response) throw erro
    throw new Error(mensagemDeErro(erro), { cause: erro })
  }
}
