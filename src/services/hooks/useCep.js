import { buscarCep } from '../api/viacep'
import { useConsulta } from './useConsulta'

// Consulta ao ViaCEP com estados de carregamento e erro para a tela.
export function useCep() {
  const { executar, ...estado } = useConsulta(
    buscarCep,
    'Não foi possível consultar o CEP agora. Preencha o endereço manualmente.',
  )
  return { consultar: executar, ...estado }
}
