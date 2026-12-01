# TravelManager — Agência de viagens

Faculdade SENAC Criciúma - ADS 3ª Fase
Disciplina: Desenvolvimento Front End — Desafio React: seis empresas (Equipe 04)

Alunos: Anthony Custódia, Júlia Dimas, Pedro Ribeiro, Rian Lima.

Sistema para uma agência organizar **clientes**, **destinos** e **pacotes turísticos**.
Não há backend: o login é simulado e os dados fictícios ficam no LocalStorage do navegador.

## Tecnologias

React 19 • Vite • NPM • React Router • Hooks • Axios • CSS • LocalStorage

## Como executar

Requisitos: Node.js 20 ou superior.

```bash
git clone https://github.com/P3dr0HDev/agencia-viagens.git
cd agencia-viagens
npm install
cp .env.example .env   # no Windows (PowerShell): Copy-Item .env.example .env
npm run dev
```

Abra o endereço mostrado no terminal (por padrão http://localhost:5173).

**Login de demonstração** (simulado, sem segurança real): as credenciais aparecem na própria tela de login e ficam em `src/services/auth.js`.

Outros comandos: `npm run build` (versão de produção), `npm run lint` (verificação do código).

## APIs públicas

| API | Tela | Uso | Documentação |
|---|---|---|---|
| ViaCEP | Clientes | Preenche o endereço a partir do CEP | https://viacep.com.br |
| REST Countries v5 | Destinos | País, moeda, bandeira e coordenadas | https://restcountries.com/docs/countries |
| Open-Meteo | Pacotes | Previsão do tempo dos próximos 7 dias no destino | https://open-meteo.com/en/docs |

ViaCEP e Open-Meteo não exigem chave. A **REST Countries v5 exige chave** (a v3.1 foi descontinuada):

1. Crie uma conta gratuita em https://restcountries.com/sign-up (plano Free: 1.000 consultas/mês).
2. Em https://restcountries.com/api-keys, adicione `localhost` nas origens CORS permitidas da chave.
3. Coloque a chave em `VITE_RESTCOUNTRIES_KEY` no `.env`.

## Estrutura

```
src/
├─ components/        componentes reutilizáveis
├─ pages/             telas
├─ context/           contexto de autenticação
├─ services/
│  ├─ api/            clientes Axios (viacep, restCountries, openMeteo)
│  ├─ storage.js      CRUD genérico no LocalStorage
│  ├─ routes/         rotas
│  └─ hooks/          hooks personalizados
└─ interfaces/
   └─ styles/         CSS
```

Planejamento completo: [docs/PLANEJAMENTO.md](docs/PLANEJAMENTO.md).

## Contribuições

| Integrante | Contribuições |
|---|---|
| Anthony Custódia | |
| Júlia Dimas | |
| Pedro Ribeiro | |
| Rian Lima | |
