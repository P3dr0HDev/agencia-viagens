// Tabela reutilizável. "colunas" define o título e como mostrar cada célula:
// [{ titulo: 'Nome', campo: 'nome' }, { titulo: 'Ações', render: (item) => <button/> }]
export default function Tabela({ colunas, itens, legenda, vazio = 'Nenhum registro encontrado.' }) {
  if (!itens.length) {
    return <p className="tabela-vazia">{vazio}</p>
  }

  return (
    <div className="tabela-container">
      <table className="tabela">
        {legenda && <caption>{legenda}</caption>}
        <thead>
          <tr>
            {colunas.map((coluna) => (
              <th key={coluna.titulo} scope="col">
                {coluna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {itens.map((item) => (
            <tr key={item.id}>
              {colunas.map((coluna) => (
                <td key={coluna.titulo} data-titulo={coluna.titulo}>
                  {coluna.render ? coluna.render(item) : item[coluna.campo]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
