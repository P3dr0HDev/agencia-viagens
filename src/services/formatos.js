// Funções de formatação usadas nas telas.

// Tira tudo que não é número: "88801-000" -> "88801000"
export const somenteDigitos = (valor) => {
  return String(valor).replace(/\D/g, '')
}

// 88801000 -> 88801-000 (funciona enquanto a pessoa digita)
export const formatarCep = (valor) => {
  const d = somenteDigitos(valor).slice(0, 8)
  if (d.length > 5) {
    return d.slice(0, 5) + '-' + d.slice(5)
  }
  return d
}

// 48999998888 -> (48) 99999-8888 | 4833334444 -> (48) 3333-4444
export const formatarTelefone = (valor) => {
  const d = somenteDigitos(valor).slice(0, 11)
  if (d.length === 0) return ''
  if (d.length <= 2) return '(' + d
  if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2)
  if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6)
  return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7)
}

// 12900 -> "R$ 12.900,00"
export const formatarMoeda = (valor) => {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// "2026-12-01" -> "01/12/2026"
export const formatarData = (data) => {
  if (!data) return ''
  const partes = data.split('-')
  return partes[2] + '/' + partes[1] + '/' + partes[0]
}

// Usada nas pesquisas: compara sem diferenciar maiúsculas de minúsculas
export const contemTexto = (texto, busca) => {
  return String(texto).toLowerCase().includes(busca.trim().toLowerCase())
}
