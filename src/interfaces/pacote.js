// Formato de um pacote turístico (o que é salvo em travel:pacotes, além de id e criadoEm).
// Catálogo da agência: o pacote aponta para um destino (destinoId), não para um cliente.
export const PACOTE_VAZIO = {
  nome: '',
  destinoId: '',
  dataInicio: '',
  dataFim: '',
  preco: '',
  descricao: '',
}

// Data de hoje no formato do <input type="date"> (AAAA-MM-DD), no fuso do navegador.
export function hojeIso() {
  const d = new Date()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

// Soma dias a uma data AAAA-MM-DD (em UTC para não sofrer com horário de verão).
export function somarDias(iso, dias) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + dias)
  return d.toISOString().slice(0, 10)
}

// Duração em dias, contando o dia de ida e o de volta (01 a 07 = 7 dias / 6 noites).
export function calcularDuracao(inicio, fim) {
  if (!inicio || !fim) return 0
  const ms = new Date(`${fim}T00:00:00Z`) - new Date(`${inicio}T00:00:00Z`)
  const dias = Math.round(ms / 86400000) + 1
  return dias > 0 ? dias : 0
}

export function descreverDuracao(dias) {
  if (!dias) return '—'
  const noites = dias - 1
  return `${dias} dia${dias > 1 ? 's' : ''} / ${noites} noite${noites === 1 ? '' : 's'}`
}

const DURACAO_MAXIMA = 90

// Retorna { campo: 'mensagem' }; objeto vazio = válido.
// "novo" = inclusão (na alteração, aceita pacote que já começou).
export function validarPacote(pacote, { destinos = [], novo = true } = {}) {
  const erros = {}
  const nome = pacote.nome.trim()
  const preco = Number(pacote.preco)

  if (!nome) erros.nome = 'Informe o nome do pacote.'
  else if (nome.length < 3) erros.nome = 'O nome precisa ter pelo menos 3 letras.'

  if (!pacote.destinoId) erros.destinoId = 'Selecione o destino.'
  else if (!destinos.some((d) => d.id === pacote.destinoId)) erros.destinoId = 'Destino não encontrado.'

  if (!pacote.dataInicio) erros.dataInicio = 'Informe a data de início.'
  else if (novo && pacote.dataInicio < hojeIso()) erros.dataInicio = 'A data de início não pode estar no passado.'

  if (!pacote.dataFim) erros.dataFim = 'Informe a data de término.'
  else if (pacote.dataInicio && pacote.dataFim < pacote.dataInicio) {
    erros.dataFim = 'O término deve ser igual ou posterior ao início.'
  } else if (calcularDuracao(pacote.dataInicio, pacote.dataFim) > DURACAO_MAXIMA) {
    erros.dataFim = `A duração máxima é de ${DURACAO_MAXIMA} dias.`
  }

  if (pacote.preco === '' || pacote.preco === null) erros.preco = 'Informe o preço.'
  else if (!Number.isFinite(preco) || preco <= 0) erros.preco = 'O preço deve ser maior que zero.'

  if (pacote.descricao.length > 500) erros.descricao = 'A descrição pode ter no máximo 500 caracteres.'

  return erros
}
