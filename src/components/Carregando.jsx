// Indicador de carregamento enquanto a API responde
const Carregando = ({ texto }) => {
  return (
    <span className="carregando" role="status">
      <span className="carregando-icone"></span>
      {texto}
    </span>
  )
}

export default Carregando
