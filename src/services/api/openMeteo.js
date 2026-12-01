import axios from 'axios'

const previsao = axios.create({
  baseURL: import.meta.env.VITE_OPENMETEO_URL || 'https://api.open-meteo.com/v1',
  timeout: 10000,
})

const geocoding = axios.create({
  baseURL: import.meta.env.VITE_OPENMETEO_GEO_URL || 'https://geocoding-api.open-meteo.com/v1',
  timeout: 10000,
})

// Cidade + código do país (ex.: "Paris", "FR") → latitude/longitude.
export async function buscarCoordenadas(cidade, paisCodigo) {
  const { data } = await geocoding.get('/search', {
    params: { name: cidade, countryCode: paisCodigo, language: 'pt', count: 1 },
  })
  const local = data.results?.[0]
  if (!local) {
    throw new Error(`Cidade "${cidade}" não encontrada no país selecionado. Confira a grafia.`)
  }
  return { latitude: local.latitude, longitude: local.longitude }
}

// Previsão dos próximos dias (decisão da equipe: sempre os próximos 7 dias).
export async function buscarPrevisao(latitude, longitude, dias = 7) {
  const { data } = await previsao.get('/forecast', {
    params: {
      latitude,
      longitude,
      daily: 'temperature_2m_max,temperature_2m_min,weather_code',
      current: 'temperature_2m,weather_code',
      timezone: 'auto',
      forecast_days: dias,
    },
  })

  return {
    atual: {
      temperatura: data.current?.temperature_2m,
      codigo: data.current?.weather_code,
    },
    dias: data.daily.time.map((dataDia, i) => ({
      data: dataDia,
      maxima: data.daily.temperature_2m_max[i],
      minima: data.daily.temperature_2m_min[i],
      codigo: data.daily.weather_code[i],
    })),
  }
}

// Tradução resumida dos códigos WMO usados pela Open-Meteo.
export function descreverTempo(codigo) {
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
