// CRUD genérico sobre o LocalStorage. Cada coleção fica em uma chave "travel:<nome>".
const PREFIXO = 'travel:'

export function ler(colecao, padrao = []) {
  try {
    const bruto = localStorage.getItem(PREFIXO + colecao)
    return bruto ? JSON.parse(bruto) : padrao
  } catch {
    return padrao
  }
}

export function gravar(colecao, valor) {
  localStorage.setItem(PREFIXO + colecao, JSON.stringify(valor))
}

export function remover(colecao) {
  localStorage.removeItem(PREFIXO + colecao)
}

export function novoId() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random())
}

export function listar(colecao) {
  return ler(colecao)
}

export function buscarPorId(colecao, id) {
  return ler(colecao).find((item) => item.id === id) || null
}

export function criar(colecao, dados) {
  const item = { ...dados, id: novoId(), criadoEm: new Date().toISOString() }
  gravar(colecao, [...ler(colecao), item])
  return item
}

export function atualizar(colecao, id, dados) {
  let atualizado = null
  const itens = ler(colecao).map((item) => {
    if (item.id !== id) return item
    atualizado = { ...item, ...dados, id, atualizadoEm: new Date().toISOString() }
    return atualizado
  })
  if (!atualizado) throw new Error('Registro não encontrado.')
  gravar(colecao, itens)
  return atualizado
}

export function excluir(colecao, id) {
  gravar(
    colecao,
    ler(colecao).filter((item) => item.id !== id),
  )
}
