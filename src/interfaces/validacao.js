// As funções validarCliente/validarDestino/validarPacote devolvem um objeto de erros,
// por exemplo { nome: 'Informe o nome.' }. Objeto vazio = formulário válido.
// Object.keys devolve a lista de campos com erro; se ela tiver algum item, há erros.
export const temErros = (erros) => {
  return Object.keys(erros).length > 0
}
