import { somenteDigitos } from '../services/formatos'

// Formato de um cliente (o que é salvo em travel:clientes, além de id e criadoEm).
export const CLIENTE_VAZIO = {
  nome: '',
  email: '',
  telefone: '',
  cep: '',
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
}

export const UFS = [
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA',
  'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO',
]

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Retorna { campo: 'mensagem' } com os erros; objeto vazio = válido.
// "outros" são os demais clientes, para impedir e-mail repetido.
export function validarCliente(cliente, outros = []) {
  const erros = {}
  const nome = cliente.nome.trim()
  const email = cliente.email.trim().toLowerCase()
  const telefone = somenteDigitos(cliente.telefone)

  if (!nome) erros.nome = 'Informe o nome.'
  else if (nome.length < 3) erros.nome = 'O nome precisa ter pelo menos 3 letras.'

  if (!email) erros.email = 'Informe o e-mail.'
  else if (!EMAIL_VALIDO.test(email)) erros.email = 'E-mail em formato inválido.'
  else if (outros.some((c) => c.email.toLowerCase() === email)) erros.email = 'Já existe um cliente com este e-mail.'

  if (!telefone) erros.telefone = 'Informe o telefone.'
  else if (telefone.length < 10) erros.telefone = 'Telefone com DDD: 10 ou 11 dígitos.'

  if (somenteDigitos(cliente.cep).length !== 8) erros.cep = 'O CEP precisa ter 8 dígitos.'
  if (!cliente.logradouro.trim()) erros.logradouro = 'Informe o logradouro.'
  if (!cliente.numero.trim()) erros.numero = 'Informe o número (ou "s/n").'
  if (!cliente.bairro.trim()) erros.bairro = 'Informe o bairro.'
  if (!cliente.cidade.trim()) erros.cidade = 'Informe a cidade.'
  if (!UFS.includes(cliente.uf)) erros.uf = 'Selecione a UF.'

  return erros
}
