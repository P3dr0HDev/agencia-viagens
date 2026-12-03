// Campo de texto reutilizável: label + input + mensagem de erro.
// O "name" também vira o id do input, ligando o <label> ao campo (acessibilidade).
const Campo = ({ label, name, type = 'text', value, onChange, erro, ajuda, placeholder, min, step, onKeyDown }) => {
  return (
    <div className="campo">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        min={min}
        step={step}
        aria-invalid={erro ? 'true' : 'false'}
        aria-describedby={erro ? name + '-erro' : undefined}
      />
      {ajuda && <small className="campo-ajuda">{ajuda}</small>}
      {erro && (
        <small id={name + '-erro'} className="campo-erro">
          {erro}
        </small>
      )}
    </div>
  )
}

export default Campo
