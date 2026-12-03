// Lista de opções reutilizável: label + select + mensagem de erro.
// As <option> são passadas como children.
const CampoSelect = ({ label, name, value, onChange, erro, ajuda, children }) => {
  return (
    <div className="campo">
      <label htmlFor={name}>{label}</label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        aria-invalid={erro ? 'true' : 'false'}
        aria-describedby={erro ? name + '-erro' : undefined}
      >
        {children}
      </select>
      {ajuda && <small className="campo-ajuda">{ajuda}</small>}
      {erro && (
        <small id={name + '-erro'} className="campo-erro">
          {erro}
        </small>
      )}
    </div>
  )
}

export default CampoSelect
