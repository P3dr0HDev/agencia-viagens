import { normalizar } from '../services/formatos'

// Formato de um destino (o que é salvo em travel:destinos, além de id e criadoEm).
// País, moeda e bandeira vêm da REST Countries; latitude/longitude da cidade vêm da Open-Meteo.
export const DESTINO_VAZIO = {
  cidade: '',
  pais: '',
  paisCodigo: '',
  capital: '',
  moedaCodigo: '',
  moedaNome: '',
  moedaSimbolo: '',
  bandeiraUrl: '',
  latitude: null,
  longitude: null,
}

// Nome da moeda em português usando o próprio navegador (a API devolve em inglês).
const nomesMoeda = new Intl.DisplayNames(['pt-BR'], { type: 'currency' })
export function nomeMoeda(codigo, padrao = '') {
  try {
    return codigo ? nomesMoeda.of(codigo) : padrao
  } catch {
    return padrao
  }
}

export function descreverMoeda(destino) {
  if (!destino.moedaCodigo) return '—'
  const simbolo = destino.moedaSimbolo ? ` (${destino.moedaSimbolo})` : ''
  return `${destino.moedaCodigo} – ${nomeMoeda(destino.moedaCodigo, destino.moedaNome)}${simbolo}`
}

// Retorna { campo: 'mensagem' }; objeto vazio = válido.
export function validarDestino(destino, outros = []) {
  const erros = {}
  const cidade = destino.cidade.trim()

  if (!destino.paisCodigo) erros.pais = 'Pesquise e selecione um país.'
  if (!cidade) erros.cidade = 'Informe a cidade.'
  else if (cidade.length < 2) erros.cidade = 'A cidade precisa ter pelo menos 2 letras.'
  else if (
    outros.some((d) => d.paisCodigo === destino.paisCodigo && normalizar(d.cidade) === normalizar(cidade))
  ) {
    erros.cidade = 'Este destino já está cadastrado.'
  }

  return erros
}
