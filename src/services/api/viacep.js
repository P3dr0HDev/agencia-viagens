import axios from 'axios'

const viacep = axios.create({
  baseURL: import.meta.env.VITE_VIACEP_URL || 'https://viacep.com.br/ws',
  timeout: 10000,
})

// Busca o endereço de um CEP. Lança erro com mensagem amigável se não existir.
export async function buscarCep(cep) {
  const somenteNumeros = String(cep).replace(/\D/g, '')
  if (somenteNumeros.length !== 8) {
    throw new Error('O CEP precisa ter 8 dígitos.')
  }

  const { data } = await viacep.get(`/${somenteNumeros}/json/`)
  if (data.erro) {
    throw new Error('CEP não encontrado.')
  }

  return {
    cep: data.cep,
    logradouro: data.logradouro,
    bairro: data.bairro,
    cidade: data.localidade,
    uf: data.uf,
  }
}
