// Funções para salvar os cadastros no LocalStorage do navegador.
// Cada cadastro fica em uma chave: "travel:clientes", "travel:destinos", "travel:pacotes" e "travel:vendas".
const PREFIXO = 'travel:'

// Lê a lista salva (ou uma lista vazia se ainda não existir nada)
export const listarItens = (colecao) => {
  const texto = localStorage.getItem(PREFIXO + colecao)
  if (texto) {
    return JSON.parse(texto)
  }
  return []
}

// Salva a lista inteira (o LocalStorage só guarda texto, por isso o JSON.stringify)
export const salvarItens = (colecao, itens) => {
  localStorage.setItem(PREFIXO + colecao, JSON.stringify(itens))
}

// Cria um id simples a partir da data/hora atual + um número aleatório
export const novoId = () => {
  return Date.now().toString() + Math.floor(Math.random() * 1000)
}

export const buscarItem = (colecao, id) => {
  return listarItens(colecao).find((item) => item.id === id)
}

// Adiciona um item novo no fim da lista
export const criarItem = (colecao, dados) => {
  dados.id = novoId()
  salvarItens(colecao, [...listarItens(colecao), dados])
}

// Troca o item que tem esse id pelos dados novos
export const atualizarItem = (colecao, id, dados) => {
  dados.id = id
  const itens = listarItens(colecao).map((item) => (item.id === id ? dados : item))
  salvarItens(colecao, itens)
}

// Remove o item que tem esse id

export const excluirItem = (colecao, id) => {
  const itens = listarItens(colecao).filter((item) => item.id !== id)
  salvarItens(colecao, itens)
}
