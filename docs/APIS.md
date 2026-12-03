# Documentação das APIs

O TravelManager consulta três APIs públicas. Todas são chamadas pelo navegador com **Axios**, por meio de instâncias criadas em `src/services/api/`. Os endereços base ficam no `.env` (modelo em `.env.example`).

| API | Arquivo | Tela | Chave |
|---|---|---|---|
| ViaCEP | `src/services/api/viacep.js` | Clientes | Não |
| REST Countries v5 | `src/services/api/restCountries.js` | Destinos | Sim (`VITE_RESTCOUNTRIES_KEY`) |
| Open-Meteo Geocoding | `src/services/api/openMeteo.js` | Destinos | Não |
| Open-Meteo Forecast | `src/services/api/openMeteo.js` | Pacotes (detalhe e cards) | Não |

---

## 1. ViaCEP: endereço do cliente

- **Documentação:** https://viacep.com.br
- **Variável:** `VITE_VIACEP_URL=https://viacep.com.br/ws`
- **Função:** `buscarCep(cep)`

**Requisição**

```
GET https://viacep.com.br/ws/{cep}/json/
```

`cep` tem 8 dígitos, só números (por exemplo `88801000`).

**Campos aproveitados da resposta**

| Campo da API | Campo do cliente |
|---|---|
| `logradouro` | `logradouro` |
| `bairro` | `bairro` |
| `localidade` | `cidade` |
| `uf` | `uf` |

**Como a tela usa:** ao completar 8 dígitos no campo CEP (ou clicar em "Buscar CEP"), o formulário consulta a API e preenche logradouro, bairro, cidade e UF. A pessoa só informa número e complemento.

**Erros tratados**

| Situação | O que a API devolve | Mensagem na tela |
|---|---|---|
| CEP com menos de 8 dígitos | (nem consulta) | "O CEP precisa ter 8 dígitos." |
| CEP inexistente | `200` com `{ "erro": true }` | "CEP não encontrado." |
| Sem internet ou API fora do ar | erro de rede | "Não foi possível consultar o CEP agora. Preencha o endereço manualmente." |

---

## 2. REST Countries v5: país, moeda e bandeira do destino

- **Documentação:** https://restcountries.com/docs/countries
- **Variáveis:** `VITE_RESTCOUNTRIES_URL=https://api.restcountries.com/countries/v5` e `VITE_RESTCOUNTRIES_KEY`
- **Funções:** `buscarPaises(nome)` e `mensagemErroPaises(erro)`

A versão 3.1 foi descontinuada. A v5 exige uma chave gratuita:

1. Crie a conta em https://restcountries.com/sign-up (plano Free: 1.000 consultas por mês, no máximo 20 a cada 10 segundos).
2. Em https://restcountries.com/api-keys, adicione `localhost` nas origens CORS permitidas da chave.
3. Coloque a chave em `VITE_RESTCOUNTRIES_KEY` no `.env` e reinicie o `npm run dev`.

**Requisição**

```
GET https://api.restcountries.com/countries/v5?q={nome}&response_fields=...&limit=100
Authorization: Bearer {chave}
```

`response_fields` pede só o necessário: `names.common`, `names.translations.por`, `codes.alpha_2`, `currencies`, `flag.url_svg` e `capitals.name`.

**Campos aproveitados da resposta** (`data.objects[]`)

| Campo da API | Campo do destino |
|---|---|
| `names.translations.por.common` (ou `names.common`) | `pais` |
| `codes.alpha_2` | `paisCodigo` |
| `capitals[0].name` | `capital` (aparece como dica no campo cidade) |
| `currencies[0].code`, `.name`, `.symbol` | `moedaCodigo`, `moedaNome`, `moedaSimbolo` |
| `flag.url_svg` | `bandeiraUrl` |

O nome da moeda vem em inglês e é mostrado como a API envia (por exemplo, "EUR – Euro (€)").

**Como a tela usa:** a pessoa digita parte do nome do país e escolhe um dos resultados. A busca `q` da API também encontra o texto em outros campos (por exemplo, "fra" na moeda "Franc"), por isso o sistema mostra primeiro os países cujo nome contém o que foi digitado, até 10 resultados.

**Erros tratados**

| Status | Mensagem na tela |
|---|---|
| sem resposta (rede) | "Sem conexão com a REST Countries. Tente novamente." |
| `401` | "Chave da REST Countries inválida (confira o .env)." |
| `403` | "Endereço não liberado na chave da REST Countries ou limite mensal atingido." |
| `429` | "Muitas consultas seguidas. Aguarde alguns segundos." |
| lista vazia | "Nenhum país encontrado com esse nome." |

---

## 3. Open-Meteo Geocoding: coordenadas da cidade do destino

- **Documentação:** https://open-meteo.com/en/docs/geocoding-api
- **Variável:** `VITE_OPENMETEO_GEO_URL=https://geocoding-api.open-meteo.com/v1`
- **Função:** `buscarCoordenadas(cidade, paisCodigo)`

**Requisição**

```
GET https://geocoding-api.open-meteo.com/v1/search?name={cidade}&countryCode={paisCodigo}&language=pt&count=1
```

**Campos aproveitados:** `results[0].latitude` e `results[0].longitude`, gravados no destino para a previsão do tempo.

**Como a tela usa:** ao salvar um destino, o sistema confere se a cidade existe no país escolhido. Se não existir, a API não devolve `results` e a tela mostra "Cidade não encontrada no país selecionado. Confira a grafia."

---

## 4. Open-Meteo Forecast: previsão e temperatura do destino

- **Documentação:** https://open-meteo.com/en/docs
- **Variável:** `VITE_OPENMETEO_URL=https://api.open-meteo.com/v1`
- **Funções:** `buscarPrevisao(lat, lon)`, `buscarTemperaturaAtual(lat, lon)` e `descreverTempo(codigo)`

**Requisição da previsão (detalhe do pacote)**

```
GET https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..
    &current=temperature_2m,weather_code
    &daily=temperature_2m_max,temperature_2m_min,weather_code
    &timezone=auto&forecast_days=7
```

**Requisição da temperatura atual (cards turísticos)**

```
GET https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&current=temperature_2m,weather_code&timezone=auto
```

**Campos aproveitados**

| Campo da API | Uso |
|---|---|
| `current.temperature_2m` | temperatura de agora |
| `current.weather_code` | condição de agora (código WMO) |
| `daily.time[]`, `daily.temperature_2m_max[]`, `daily.temperature_2m_min[]`, `daily.weather_code[]` | um item por dia nos próximos 7 dias |

A API devolve os dias em listas separadas; o sistema junta tudo em uma lista de objetos `{ data, maxima, minima, codigo }`. O código WMO vira texto ("Céu limpo", "Chuva", ...) em `descreverTempo`.

**Como as telas usam**

- **Detalhe do pacote** (`/pacotes/:id`): temperatura de agora e previsão dos próximos 7 dias no destino. Mostra "Consultando previsão do tempo..." enquanto carrega e uma mensagem de erro se a API falhar.
- **Cards turísticos** (Pacotes → "Cards"): bandeira, temperatura de agora e preço de cada pacote. Se a consulta falhar, o card mostra "Temperatura indisponível" e continua funcionando.

---

## Dados no LocalStorage

Não há back-end. Os dados fictícios ficam no LocalStorage do navegador:

| Chave | Conteúdo |
|---|---|
| `travel:clientes` | `{ id, nome, email, telefone, cep, logradouro, numero, complemento, bairro, cidade, uf }` |
| `travel:destinos` | `{ id, cidade, pais, paisCodigo, capital, moedaCodigo, moedaNome, moedaSimbolo, bandeiraUrl, latitude, longitude }` |
| `travel:pacotes` | `{ id, nome, destinoId, dataInicio, dataFim, preco, origem, vagas, descricao }` (`vagas: null` = ilimitadas) |
| `travel:vendas` | `{ id, pacoteId, clienteId, pessoas, valorTotal, data }` |
| `travel:sessao` | usuário logado (login simulado) |

Na primeira execução, `src/services/seed.js` grava clientes, destinos, pacotes e vendas de exemplo. Para recriar os exemplos, apague a chave correspondente no DevTools (Application → Local Storage) e recarregue a página.
