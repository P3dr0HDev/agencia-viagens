import { useEffect, useRef } from 'react'

// Caixa de confirmação acessível usando o <dialog> nativo (foco preso e Esc já inclusos).
export default function ConfirmarDialogo({ aberto, titulo, mensagem, textoConfirmar = 'Confirmar', onConfirmar, onCancelar }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (aberto && !dialogo.open) dialogo.showModal()
    if (!aberto && dialogo.open) dialogo.close()
  }, [aberto])

  return (
    <dialog ref={ref} className="dialogo" aria-labelledby="dialogo-titulo" onCancel={onCancelar}>
      <h2 id="dialogo-titulo">{titulo}</h2>
      <p>{mensagem}</p>
      <div className="acoes">
        <button type="button" className="secundario" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="button" className="perigo" onClick={onConfirmar}>
          {textoConfirmar}
        </button>
      </div>
    </dialog>
  )
}
