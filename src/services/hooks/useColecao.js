import { useCallback, useState } from 'react'
import * as storage from '../storage'

// Hook genérico de CRUD: mantém a lista em estado do React e sincronizada com o LocalStorage.
// Usado pelos três cadastros (clientes, destinos e pacotes).
export function useColecao(colecao) {
  const [itens, setItens] = useState(() => storage.listar(colecao))

  const recarregar = useCallback(() => setItens(storage.listar(colecao)), [colecao])

  const buscarPorId = useCallback((id) => storage.buscarPorId(colecao, id), [colecao])

  const criar = useCallback(
    (dados) => {
      const item = storage.criar(colecao, dados)
      recarregar()
      return item
    },
    [colecao, recarregar],
  )

  const atualizar = useCallback(
    (id, dados) => {
      const item = storage.atualizar(colecao, id, dados)
      recarregar()
      return item
    },
    [colecao, recarregar],
  )

  const excluir = useCallback(
    (id) => {
      storage.excluir(colecao, id)
      recarregar()
    },
    [colecao, recarregar],
  )

  return { itens, buscarPorId, criar, atualizar, excluir }
}
