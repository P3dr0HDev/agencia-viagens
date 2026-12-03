// Formato de uma venda: um cliente comprou um pacote para algumas pessoas.
// { id, pacoteId, clienteId, pessoas, valorTotal, data }
export const VENDA_VAZIA = {
  clienteId: '',
  pessoas: 1,
}

// Quantas vagas do pacote já foram vendidas (soma das pessoas de todas as vendas dele)
export const vagasVendidas = (pacoteId, vendas) => {
  return vendas.filter((v) => v.pacoteId === pacoteId).reduce((total, v) => total + v.pessoas, 0)
}

// Pacote com vagas ilimitadas guarda "vagas: null"
export const temVagasIlimitadas = (pacote) => pacote.vagas === null

// Quantas vagas ainda estão livres (Infinity quando o pacote é ilimitado)
export const vagasDisponiveis = (pacote, vendas) => {
  if (temVagasIlimitadas(pacote)) return Infinity
  const livres = Number(pacote.vagas) - vagasVendidas(pacote.id, vendas)
  return livres > 0 ? livres : 0
}

// Texto curto das vagas para listas e cards: "Ilimitadas", "Esgotado" ou "16 de 20"
export const descreverVagas = (pacote, vendas) => {
  if (temVagasIlimitadas(pacote)) return 'Ilimitadas'
  const livres = vagasDisponiveis(pacote, vendas)
  return livres === 0 ? 'Esgotado' : livres + ' de ' + pacote.vagas
}

// Ex.: 1 -> "1 pessoa", 3 -> "3 pessoas"
export const descreverPessoas = (quantidade) => {
  return quantidade + (quantidade === 1 ? ' pessoa' : ' pessoas')
}

// Retorna um objeto com as mensagens de erro. Objeto vazio = tudo certo.
export const validarVenda = (venda, disponiveis) => {
  const erros = {}
  const pessoas = Number(venda.pessoas)

  if (venda.clienteId === '') erros.clienteId = 'Selecione o cliente.'

  if (!Number.isInteger(pessoas) || pessoas < 1) erros.pessoas = 'Informe pelo menos 1 pessoa.'
  else if (pessoas > disponiveis) erros.pessoas = 'Só há ' + disponiveis + ' vaga(s) disponível(is).'

  return erros
}
