import { useState } from 'react'
import { excluirItem, listarItens } from '../storage'

// Hook personalizado usado nas telas de lista (clientes, destinos e pacotes):
// guarda a lista em um useState e mantém o LocalStorage atualizado ao excluir.
export const useColecao = (colecao) => {
  const [itens, setItens] = useState(listarItens(colecao))

  const excluir = (id) => {
    excluirItem(colecao, id)
    setItens(listarItens(colecao)) // relê a lista para a tela atualizar
  }

  return { itens, excluir }
}
