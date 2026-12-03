import { somenteDigitos } from '../services/formatos'

// Formato de um cliente (o que é salvo no LocalStorage, além do id)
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

const REGEX_EMAIL = /\S+@\S+\.\S+/

// Retorna um objeto com as mensagens de erro. Objeto vazio = tudo certo.
// "outros" = os demais clientes, para não repetir e-mail.
export const validarCliente = (cliente, outros) => {
  const erros = {}
  const email = cliente.email.trim().toLowerCase()
  const telefone = somenteDigitos(cliente.telefone)

  if (cliente.nome.trim() === '') erros.nome = 'Informe o nome.'
  else if (cliente.nome.trim().length < 3) erros.nome = 'O nome precisa ter pelo menos 3 letras.'

  if (email === '') erros.email = 'Informe o e-mail.'
  else if (!REGEX_EMAIL.test(email)) erros.email = 'E-mail em formato inválido.'
  else if (outros.find((c) => c.email === email)) erros.email = 'Já existe um cliente com este e-mail.'

  if (telefone === '') erros.telefone = 'Informe o telefone.'
  else if (telefone.length < 10) erros.telefone = 'Telefone com DDD: 10 ou 11 dígitos.'

  if (somenteDigitos(cliente.cep).length !== 8) erros.cep = 'O CEP precisa ter 8 dígitos.'
  if (cliente.logradouro.trim() === '') erros.logradouro = 'Informe o logradouro.'
  if (cliente.numero.trim() === '') erros.numero = 'Informe o número (ou "s/n").'
  if (cliente.bairro.trim() === '') erros.bairro = 'Informe o bairro.'
  if (cliente.cidade.trim() === '') erros.cidade = 'Informe a cidade.'
  if (cliente.uf === '') erros.uf = 'Selecione a UF.'

  return erros
}
