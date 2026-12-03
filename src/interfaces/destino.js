// Formato de um destino. País, moeda e bandeira vêm da REST Countries;
// latitude/longitude da cidade vêm da Open-Meteo (usadas na previsão do tempo).
export const DESTINO_VAZIO = {
  cidade: '',
  pais: '',
  paisCodigo: '',
  capital: '',
  moedaCodigo: '',
  moedaNome: '',
  moedaSimbolo: '',
  bandeiraUrl: '',
  latitude: null,
  longitude: null,
}

// Ex.: "EUR – Euro (€)"
export const descreverMoeda = (destino) => {
  if (!destino.moedaCodigo) return '—'
  return destino.moedaCodigo + ' – ' + destino.moedaNome + ' (' + destino.moedaSimbolo + ')'
}

// Retorna um objeto com as mensagens de erro. Objeto vazio = tudo certo.
// "outros" = os demais destinos, para não cadastrar o mesmo duas vezes.
export const validarDestino = (destino, outros) => {
  const erros = {}
  const cidade = destino.cidade.trim().toLowerCase()

  if (destino.paisCodigo === '') erros.pais = 'Pesquise e selecione um país.'

  if (cidade === '') {
    erros.cidade = 'Informe a cidade.'
  } else if (cidade.length < 2) {
    erros.cidade = 'A cidade precisa ter pelo menos 2 letras.'
  } else {
    const repetido = outros.find((d) => d.paisCodigo === destino.paisCodigo && d.cidade.toLowerCase() === cidade)
    if (repetido) erros.cidade = 'Este destino já está cadastrado.'
  }

  return erros
}
