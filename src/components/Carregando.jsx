// Indicador de carregamento anunciado pelo leitor de tela.
export default function Carregando({ texto = 'Carregando...' }) {
  return (
    <span className="carregando" role="status">
      <span className="carregando-icone" aria-hidden="true" />
      {texto}
    </span>
  )
}
