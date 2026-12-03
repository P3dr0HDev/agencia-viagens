// Cidade de onde a agência calcula o preço dos pacotes (pode ser trocada em cada pacote)
export const SAIDA_PADRAO = 'Criciúma (SC)'

// Aviso que acompanha o preço: o valor vale só para a cidade de saída
export const avisoValor = (origem) => '* Valor saindo de ' + (origem || SAIDA_PADRAO) + '. Para outras localizações, consultar valor.'

// Formato de um pacote turístico (catálogo da agência: aponta para um destino, não para um cliente)
export const PACOTE_VAZIO = {
  nome: '',
  destinoId: '',
  dataInicio: '',
  dataFim: '',
  preco: '',
  origem: SAIDA_PADRAO,
  vagas: '',
  descricao: '',
}

const UM_DIA = 24 * 60 * 60 * 1000 // em milissegundos

// Converte um Date para texto "AAAA-MM-DD" (o formato do <input type="date">)
const dataParaTexto = (data) => {
  const ano = data.getFullYear()
  const mes = data.getMonth() + 1
  const dia = data.getDate()
  return ano + '-' + (mes < 10 ? '0' + mes : mes) + '-' + (dia < 10 ? '0' + dia : dia)
}

export const hoje = () => {
  return dataParaTexto(new Date())
}

// Ex.: somarDias("2026-12-01", 5) -> "2026-12-06"
export const somarDias = (data, dias) => {
  const resultado = new Date(data + 'T12:00:00')
  resultado.setDate(resultado.getDate() + dias)
  return dataParaTexto(resultado)
}

// Duração contando o dia de ida e o de volta: 01 a 07 = 7 dias
export const calcularDuracao = (inicio, fim) => {
  if (!inicio || !fim) return 0
  const diferenca = new Date(fim + 'T12:00:00') - new Date(inicio + 'T12:00:00')
  const dias = Math.round(diferenca / UM_DIA) + 1
  return dias > 0 ? dias : 0
}

// 7 -> "7 dias / 6 noites"
export const descreverDuracao = (dias) => {
  if (dias === 0) return '—'
  const noites = dias - 1
  return dias + (dias === 1 ? ' dia' : ' dias') + ' / ' + noites + (noites === 1 ? ' noite' : ' noites')
}

// Retorna um objeto com as mensagens de erro. Objeto vazio = tudo certo.
// "novo" = inclusão (na alteração aceita pacote que já começou).
// "vendidas" = vagas já vendidas (o total de vagas não pode ficar menor que isso).
export const validarPacote = (pacote, novo, vendidas = 0) => {
  const erros = {}
  const preco = Number(pacote.preco)
  const vagas = Number(pacote.vagas)

  if (pacote.nome.trim() === '') erros.nome = 'Informe o nome do pacote.'
  else if (pacote.nome.trim().length < 3) erros.nome = 'O nome precisa ter pelo menos 3 letras.'

  if (pacote.destinoId === '') erros.destinoId = 'Selecione o destino.'

  if (pacote.dataInicio === '') erros.dataInicio = 'Informe a data de início.'
  else if (novo && pacote.dataInicio < hoje()) erros.dataInicio = 'A data de início não pode estar no passado.'

  if (pacote.dataFim === '') erros.dataFim = 'Informe a data de término.'
  else if (pacote.dataFim < pacote.dataInicio) erros.dataFim = 'O término deve ser igual ou posterior ao início.'
  else if (calcularDuracao(pacote.dataInicio, pacote.dataFim) > 90) erros.dataFim = 'A duração máxima é de 90 dias.'

  if (pacote.preco === '') erros.preco = 'Informe o preço.'
  else if (!(preco > 0)) erros.preco = 'O preço deve ser maior que zero.'

  if (pacote.origem.trim() === '') erros.origem = 'Informe a cidade de saída.'

  if (pacote.vagas === null) {
    // vagas ilimitadas: nada a validar
  } else if (pacote.vagas === '') erros.vagas = 'Informe o número de vagas.'
  else if (!Number.isInteger(vagas) || vagas < 1) erros.vagas = 'As vagas devem ser um número inteiro maior que zero.'
  else if (vagas < vendidas) erros.vagas = 'Já foram vendidas ' + vendidas + ' vaga(s); o total não pode ser menor.'

  return erros
}
