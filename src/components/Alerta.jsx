// Mensagem de sucesso, erro ou informação. role="alert"/"status" faz o leitor de tela anunciar.
export default function Alerta({ tipo = 'info', children, onFechar }) {
  if (!children) return null

  return (
    <div className={`alerta alerta-${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      <span>{children}</span>
      {onFechar && (
        <button type="button" onClick={onFechar} aria-label="Fechar mensagem">
          ×
        </button>
      )}
    </div>
  )
}
