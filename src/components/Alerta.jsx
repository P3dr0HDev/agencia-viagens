// Mensagem de sucesso ou erro. Só aparece se tiver texto (renderização condicional).
// role="alert" faz o leitor de tela anunciar a mensagem.
const Alerta = ({ tipo, texto, onFechar }) => {
  if (!texto) return null

  return (
    <div className={'alerta alerta-' + tipo} role="alert">
      <span>{texto}</span>
      {onFechar && (
        <button type="button" onClick={onFechar} aria-label="Fechar mensagem">
          ×
        </button>
      )}
    </div>
  )
}

export default Alerta
