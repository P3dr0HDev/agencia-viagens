import axios from 'axios'

// Instância do Axios com o endereço base da API (vem do arquivo .env)
const viacep = axios.create({
  baseURL: import.meta.env.VITE_VIACEP_URL,
})

// Busca o endereço de um CEP (só números, 8 dígitos)
export const buscarCep = async (cep) => {
  const resposta = await viacep.get('/' + cep + '/json/')

  // O ViaCEP responde { erro: true } quando o CEP não existe
  if (resposta.data.erro) {
    throw new Error('CEP não encontrado.')
  }

  return {
    logradouro: resposta.data.logradouro,
    bairro: resposta.data.bairro,
    cidade: resposta.data.localidade,
    uf: resposta.data.uf,
  }
}
