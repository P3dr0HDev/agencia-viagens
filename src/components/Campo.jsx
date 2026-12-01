import { useId } from 'react'

// Campo de formulário reutilizável: label + input/select/textarea + mensagem de erro acessível.
// Use como="select" (com <option> em children) ou como="textarea" para trocar o elemento.
export default function Campo({ label, erro, ajuda, como = 'input', children, className = '', ...props }) {
  const id = useId()
  const idErro = `${id}-erro`
  const idAjuda = `${id}-ajuda`
  const descricao = [erro && idErro, ajuda && idAjuda].filter(Boolean).join(' ') || undefined
  const Elemento = como

  return (
    <div className={`campo ${className}`.trim()}>
      <label htmlFor={id}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      <Elemento id={id} aria-invalid={!!erro} aria-describedby={descricao} {...props}>
        {children}
      </Elemento>
      {ajuda && (
        <small id={idAjuda} className="campo-ajuda">
          {ajuda}
        </small>
      )}
      {erro && (
        <small id={idErro} className="campo-erro">
          {erro}
        </small>
      )}
    </div>
  )
}
