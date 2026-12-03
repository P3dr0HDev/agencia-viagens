// Caixa de confirmação (ex.: antes de excluir). Só aparece quando "aberto" é true.
const ConfirmarDialogo = ({ aberto, titulo, mensagem, onConfirmar, onCancelar }) => {
  if (!aberto) return null

  return (
    <div className="dialogo-fundo">
      <div className="dialogo" role="dialog" aria-modal="true" aria-labelledby="dialogo-titulo">
        <h2 id="dialogo-titulo">{titulo}</h2>
        <p>{mensagem}</p>
        <div className="acoes">
          <button type="button" className="secundario" onClick={onCancelar} autoFocus>
            Cancelar
          </button>
          <button type="button" className="perigo" onClick={onConfirmar}>
            Excluir
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmarDialogo
