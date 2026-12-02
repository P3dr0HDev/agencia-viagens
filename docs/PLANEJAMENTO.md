# TravelManager — Planejamento

Equipe 04 • Agência de viagens • Desafio React: seis empresas (Senac Criciúma, ADS 3ª fase, 2026/2).
Referência máxima: `Trabalho.pdf` (slides 06, 09, 10, 11 e 12).

> Status: **rascunho** — itens marcados com ❓ dependem de decisão da equipe.

---

## 1. Problema

Uma agência precisa organizar **destinos** e **pacotes turísticos**, além dos seus **clientes**.

## 2. Requisitos (checklist do PDF)

### Acesso e navegação
- [x] Login simulado e logout
- [x] Rotas internas protegidas (simulação)
- [x] Dashboard e menu de navegação

### Três cadastros completos (Clientes ✅, Destinos ✅, Pacotes ✅)
- [x] Inclusão, alteração e exclusão
- [x] Listagem, pesquisa e filtros
- [x] Validação dos campos

### Integração externa
- [x] Consulta à API nas três telas
- [x] Loading, mensagens de erro e sucesso
- [x] Aproveitar os dados retornados

### Interface e persistência
- [ ] Layout responsivo e acessível
- [ ] Componentes reutilizáveis
- [ ] LocalStorage para dados fictícios (sem backend, sem banco)

### Demonstrações exigidas
- [x] Consultar um país e mostrar a previsão do tempo associada a um destino
- [x] Cadastrar um cliente, informar o CEP e preencher o endereço automaticamente

### Desafio opcional
- [ ] Cards turísticos com bandeira, temperatura e preço

### Entregáveis
- [ ] Slides PPTX ou PDF (roteiro de 12 tópicos — slide 11)
- [ ] Repositório GitHub
- [ ] README com instruções de execução
- [ ] Documentação das APIs
- [ ] Identificação das contribuições
- [ ] Demonstração em sala (10 min slides + 10 min demo + 5 min perguntas)

## 3. Tecnologias (obrigatórias)

React • Vite • NPM • React Router • Hooks • Axios • CSS • Git/GitHub • LocalStorage

Base técnica igual aos projetos de `frontend/` (React 19, Vite 8, `react-router-dom` 7, Axios, ESLint)
e aos padrões já usados em `projeto-controle-estoque/estoque-app` (AuthContext, RotaPrivada, Layout com `<Outlet />`).

## 4. Cadastros e integração com API

| Tela | Campos mínimos (PDF) | API | Uso |
|---|---|---|---|
| **Clientes** | nome, contato, endereço | **ViaCEP** | CEP → logradouro, bairro, cidade, UF |
| **Destinos** | país, cidade, moeda | **REST Countries** | busca país → nome PT, moeda, bandeira, capital, coordenadas |
| **Pacotes** | destino, duração, preço, período | **Open-Meteo** | previsão do tempo do destino escolhido |

Detalhes das APIs:

- **ViaCEP** — `https://viacep.com.br/ws/{cep}/json/` → retorna `{ erro: true }` para CEP inexistente. Sem chave.
- **REST Countries v5** — `https://api.restcountries.com/countries/v5?q={nome}&response_fields=...`
  (a v3.1 foi **descontinuada**). Exige chave `Authorization: Bearer <chave>`; plano Free = 1.000 consultas/mês,
  máx. 20 req/10 s. Chamadas do navegador só funcionam se `localhost` estiver nas origens CORS da chave.
  Resposta: `data.objects[]` com `names.translations.por.common`, `codes.alpha_2`, `currencies[] {code,name,symbol}`,
  `flag.url_svg`, `capitals[] {name, coordinates{lat,lng}}`.
- **Open-Meteo Geocoding** — `https://geocoding-api.open-meteo.com/v1/search?name={cidade}&language=pt&countryCode={cca2}`
  → latitude/longitude da cidade do destino. Sem chave.
- **Open-Meteo Forecast** — `https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`
  → previsão diária. Sem chave.

A chave da REST Countries fica no `.env` (`VITE_RESTCOUNTRIES_KEY`), conforme orientação do slide 10.
Por ser uma variável `VITE_`, ela vai para o código do navegador: aceitável aqui (chave gratuita, restrita por origem).

## 5. Modelo de dados (LocalStorage)

```js
// travel:clientes
{ id, nome, email, telefone, cep, logradouro, numero, complemento, bairro, cidade, uf, criadoEm }

// travel:destinos
{ id, pais, paisCodigo, cidade, moedaCodigo, moedaNome, moedaSimbolo, bandeiraUrl, latitude, longitude, criadoEm }

// travel:pacotes
{ id, nome, destinoId, dataInicio, dataFim, duracaoDias, preco, descricao, criadoEm }
// duracaoDias calculado a partir do período

// travel:sessao
{ usuario: { nome, email }, logadoEm }
```

Primeira execução popula dados fictícios (seed) para a demonstração.

## 6. Rotas

```
/login                      pública
/                           → /dashboard
/dashboard                  protegida — resumo + cards turísticos (opcional)
/clientes                   lista + busca + filtros
/clientes/novo | /:id/editar
/destinos                   lista + busca + filtro por moeda/país
/destinos/novo | /:id/editar
/pacotes                    lista + busca + filtros (destino, faixa de preço, período)
/pacotes/novo  | /:id/editar
/pacotes/:id                detalhe com previsão do tempo
*                           404
```

## 7. Estrutura de pastas (sugerida pelo slide 10)

```
agencia-viagens/
├─ docs/PLANEJAMENTO.md
├─ .env.example
├─ README.md
└─ src/
   ├─ components/      Layout, Menu, RotaPrivada, Campo, Botao, Tabela, Alerta, Carregando,
   │                   ConfirmarDialogo, CardDestino, PrevisaoTempo, BarraBusca
   ├─ pages/           Login, Dashboard, Clientes*, Destinos*, Pacotes*, NaoEncontrado
   ├─ services/
   │  ├─ api/          viacep.js, restCountries.js, openMeteo.js (instâncias Axios)
   │  ├─ storage.js    CRUD genérico em LocalStorage
   │  ├─ routes/       definição de rotas
   │  └─ hooks/        useLocalStorage, useCrud, useCep, useAuth
   ├─ interfaces/      formatos dos objetos + validações
   │  └─ styles/       CSS global e por componente
   ├─ context/         AuthContext
   ├─ App.jsx
   └─ main.jsx
```

## 8. Fases

1. **Base** — scaffold Vite, dependências, ESLint, estrutura de pastas, `.env`, README inicial.
2. **Acesso** — AuthContext, Login simulado, RotaPrivada, Layout + menu responsivo, logout.
3. **Infra comum** — storage genérico, hooks `useCrud`, componentes de formulário/tabela/alerta.
4. **Clientes** — CRUD + ViaCEP.
5. **Destinos** — CRUD + REST Countries.
6. **Pacotes** — CRUD + Open-Meteo + tela de detalhe.
7. **Dashboard** — contadores + cards (bandeira, temperatura, preço).
8. **Qualidade** — responsividade, acessibilidade (labels, foco, contraste, `aria-live`), revisão de validações.
9. **Entrega** — README, documentação das APIs, contribuições, slides.

## 9. Decisões

| Tema | Decisão |
|---|---|
| Login | Usuário demo fixo validado no front; sessão em `travel:sessao` |
| Previsão do tempo | Sempre os próximos 7 dias do destino ("clima agora"), independente do período do pacote |
| Linguagem | JavaScript; `interfaces/` guarda formatos de objeto e validações |
| Repositório | `github.com/P3dr0HDev/agencia-viagens` (este repositório) |
| Equipe | Anthony Custódia, Júlia Dimas, Pedro Ribeiro, Rian Lima |
| Visual | Sem identidade visual por enquanto: foco em sistema funcional; CSS mínimo, responsivo e acessível |

### Notas de implementação
- REST Countries v5: a busca `q` também casa com outros campos (ex.: "fra" na moeda "Franc") e vem em ordem
  alfabética; o app pede até 100 resultados e ordena pela semelhança do nome do país (pt/inglês).
- Nome da moeda exibido em português via `Intl.DisplayNames` do navegador (a API devolve em inglês).
- Ao salvar um destino, a cidade é localizada pela Open-Meteo Geocoding (valida a cidade e guarda lat/long).
- Destino usado em algum pacote não pode ser excluído.

- Pacote é **catálogo** da agência (não vinculado a cliente); reservas ficam como melhoria futura.
- Pacotes de exemplo usam datas relativas ao dia da primeira execução, para estarem sempre no futuro.
