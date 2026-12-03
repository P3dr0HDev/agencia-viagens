import axios from 'axios'

// Previsão do tempo
const previsao = axios.create({
  baseURL: import.meta.env.VITE_OPENMETEO_URL,
})

// Geocoding: transforma o nome da cidade em latitude/longitude
const geocoding = axios.create({
  baseURL: import.meta.env.VITE_OPENMETEO_GEO_URL,
})

// Ex.: buscarCoordenadas("Paris", "FR") -> { latitude: 48.85, longitude: 2.34 }
export const buscarCoordenadas = async (cidade, paisCodigo) => {
  const resposta = await geocoding.get('/search', {
    params: { name: cidade, countryCode: paisCodigo, language: 'pt', count: 1 },
  })

  // Quando não encontra, a API não manda a lista "results"
  if (!resposta.data.results) {
    throw new Error('Cidade "' + cidade + '" não encontrada no país selecionado. Confira a grafia.')
  }

  return {
    latitude: resposta.data.results[0].latitude,
    longitude: resposta.data.results[0].longitude,
  }
}

// Previsão de agora + próximos 7 dias
export const buscarPrevisao = async (latitude, longitude) => {
  const resposta = await previsao.get('/forecast', {
    params: {
      latitude: latitude,
      longitude: longitude,
      current: 'temperature_2m,weather_code',
      daily: 'temperature_2m_max,temperature_2m_min,weather_code',
      timezone: 'auto',
      forecast_days: 7,
    },
  })

  const dados = resposta.data

  // A API manda os dias em listas separadas (datas, máximas, mínimas...).
  // Juntamos tudo em uma lista de objetos, um por dia.
  const dias = dados.daily.time.map((data, i) => ({
    data: data,
    maxima: dados.daily.temperature_2m_max[i],
    minima: dados.daily.temperature_2m_min[i],
    codigo: dados.daily.weather_code[i],
  }))

  return {
    temperaturaAtual: dados.current.temperature_2m,
    codigoAtual: dados.current.weather_code,
    dias: dias,
  }
}

// Só a temperatura de agora (usada nos cards turísticos)
export const buscarTemperaturaAtual = async (latitude, longitude) => {
  const resposta = await previsao.get('/forecast', {
    params: {
      latitude: latitude,
      longitude: longitude,
      current: 'temperature_2m,weather_code',
      timezone: 'auto',
    },
  })

  return {
    temperatura: resposta.data.current.temperature_2m,
    codigo: resposta.data.current.weather_code,
  }
}

// Traduz o código do tempo da Open-Meteo (tabela WMO) para texto
export const descreverTempo = (codigo) => {
  if (codigo === 0) return 'Céu limpo'
  if (codigo <= 3) return 'Parcialmente nublado'
  if (codigo <= 48) return 'Neblina'
  if (codigo <= 57) return 'Garoa'
  if (codigo <= 67) return 'Chuva'
  if (codigo <= 77) return 'Neve'
  if (codigo <= 82) return 'Pancadas de chuva'
  if (codigo <= 86) return 'Pancadas de neve'
  return 'Tempestade'
}
