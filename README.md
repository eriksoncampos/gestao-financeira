# Gestão Financeira

Aplicação full-stack para cadastro de usuários e controle de receitas e despesas pessoais.

O projeto está dividido em duas partes independentes:

- [Backend](./backend/README.md): API REST em Node.js, Express, PostgreSQL e Sequelize
- [Frontend](./frontend/README.md): interface web em React e Vite

## Funcionalidades

- Cadastro e autenticação com JWT
- Gerenciamento completo de transações
- Entradas e saídas separadas por usuário
- Filtros por período, tipo e descrição
- Cálculo de entradas, saídas e saldo
- Gráficos financeiros
- Exportação de relatório em PDF
- Documentação da API com Swagger

## Tecnologias

### Backend

- Node.js e Express
- PostgreSQL e Sequelize
- JWT e bcryptjs
- Swagger
- Pino
- Jest e Supertest

### Frontend

- React e Vite
- Tailwind CSS
- Axios
- Recharts
- Lucide React

## Estrutura

```text
gestao-financeira/
├── backend/          # API REST
├── frontend/         # Aplicação web React
├── README.md
└── .gitignore
```

## Pré-requisitos

- Node.js e npm
- PostgreSQL

## Configuração e execução

### 1. Backend

```bash
cd backend
npm install
Copy-Item .env.example .env
```

Configure as variáveis do PostgreSQL, JWT e CORS no `.env`, crie o banco e execute:

```bash
npx sequelize-cli db:migrate
npm run dev
```

A API será iniciada em `http://localhost:3000` e o Swagger em `http://localhost:3000/api-docs`.

### 2. Frontend

Em outro terminal:

```bash
cd frontend
npm install
```

Opcionalmente, crie um `.env` em `frontend/`:

```env
VITE_API_URL=http://localhost:3000/api
```

Depois execute:

```bash
npm run dev
```

Acesse `http://localhost:5173`.

## Produção

No backend, configure `NODE_ENV=production` e use `DATABASE_URL` para a conexão PostgreSQL. O frontend deve ser compilado com a URL pública da API:

```powershell
$env:VITE_API_URL="https://seu-dominio/api"
cd frontend
npm run build
```

## Testes e qualidade

Backend:

```bash
cd backend
npm test
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

## Documentação detalhada

- [Documentação do backend](./backend/README.md)
- [Documentação do frontend](./frontend/README.md)
