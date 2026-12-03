# TravelManager — Agência de viagens

Faculdade SENAC Criciúma - ADS 3ª Fase
Disciplina: Desenvolvimento Front End — Desafio React: seis empresas (Equipe 04)

Alunos: Anthony Custódia, Júlia Dimas, Pedro Ribeiro, Rian Lima.

Sistema para uma agência organizar **clientes**, **destinos** e **pacotes turísticos**.
Não há backend: o login é simulado e os dados fictícios ficam no LocalStorage do navegador.

## Funcionalidades

- **Login simulado e logout**, com rotas internas protegidas.
- **Painel** com três indicadores: **clientes** (total e quantos já compraram), **pacotes vendidos** (vendas, pessoas e receita) e **pacotes disponíveis** (com vaga e ainda por partir), além do quadro "Próximas partidas" e das últimas vendas.
- **Clientes:** inclusão, alteração, exclusão, pesquisa e filtro por UF. O endereço é preenchido pelo CEP (ViaCEP).
- **Destinos:** inclusão, alteração, exclusão, pesquisa e filtro por moeda. País, moeda e bandeira vêm da REST Countries; a cidade é conferida pela Open-Meteo.
- **Pacotes:** inclusão, alteração, exclusão, pesquisa e filtros por destino, preço e data. A duração é calculada pelo período.
- **Vendas:** cada pacote tem um número de vagas ou vagas ilimitadas. No detalhe do pacote, a agência registra a venda (cliente e quantidade de pessoas), vê as vendas feitas e pode excluir uma venda. O sistema não deixa vender mais do que as vagas livres; pacote sem vaga aparece como "Esgotado" na lista e nos cards, e há filtro por situação.
- **Cidade de saída:** cada pacote informa de onde sai (padrão: Criciúma (SC)). O preço aparece com o aviso "* Valor saindo de [cidade]. Para outras localizações, consultar valor." na lista, nos cards e no detalhe.
- **Detalhe do pacote** com a previsão do tempo dos próximos 7 dias no destino (Open-Meteo).
- **Cards turísticos** (desafio opcional): em Pacotes → "Cards", cada pacote aparece com bandeira, temperatura de agora no destino e preço.
- Validação dos campos, mensagens de carregamento, erro e sucesso, layout responsivo e acessível.

## Tecnologias

React 19 • Vite • NPM • React Router • Hooks • Axios • CSS • LocalStorage • Git e GitHub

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
| Open-Meteo | Destinos e Pacotes | Coordenadas da cidade, previsão dos próximos 7 dias e temperatura dos cards | https://open-meteo.com/en/docs |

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

## Documentação

- [docs/APIS.md](docs/APIS.md): endpoints, campos aproveitados e erros tratados de cada API.
- [docs/PLANEJAMENTO.md](docs/PLANEJAMENTO.md): requisitos, modelo de dados, rotas e decisões.
- [docs/TravelManager-Seminario.pptx](docs/TravelManager-Seminario.pptx): slides da apresentação.

## Demonstração em sala

1. Entrar com o acesso de demonstração mostrado na tela de login.
2. **Clientes → Novo cliente:** digitar um CEP (por exemplo, 88801-000) e ver o endereço preenchido.
3. **Destinos → Novo destino:** pesquisar um país (por exemplo, "Itália"), escolher, informar a cidade e salvar.
4. **Pacotes → Novo pacote:** escolher o destino criado, o período, o preço e as vagas.
5. Abrir o pacote para ver a previsão do tempo no destino e registrar uma venda para um cliente.
6. Voltar ao **Painel** e mostrar os indicadores de clientes, pacotes vendidos e disponíveis atualizados.
7. **Pacotes → Cards:** mostrar os cards com bandeira, temperatura, preço e vagas.

## Contribuições

| Integrante | Contribuições |
|---|---|
| Anthony Custódia | Base do projeto, login simulado, cadastros de clientes (ViaCEP) e destinos (REST Countries + Open-Meteo), cadastro de pacotes com previsão do tempo, simplificação do código |
| Júlia Dimas | Em dupla: identidade visual (logo, cores, tipografia, quadro de partidas), painel com clientes, pacotes vendidos e disponíveis, vendas e vagas (incluindo vagas ilimitadas), cidade de saída com aviso no preço, cards turísticos, documentação das APIs, slides do seminário |
| Pedro Ribeiro | DevOps, Criação do repositório e estrutura inicial com Vite |
| Rian Lima | Em dupla: identidade visual (logo, cores, tipografia, quadro de partidas), painel com clientes, pacotes vendidos e disponíveis, vendas e vagas (incluindo vagas ilimitadas), cidade de saída com aviso no preço, cards turísticos, documentação das APIs, slides do seminário |
