# Backend - API de Gestão Financeira

API REST da aplicação de gestão financeira. O backend é responsável pelo cadastro e autenticação de usuários, pelo CRUD de transações e pelo acesso ao banco PostgreSQL.

## Tecnologias

- Node.js
- Express 5
- PostgreSQL
- Sequelize e Sequelize CLI
- JWT
- bcryptjs
- Swagger UI e swagger-autogen
- Pino, pino-http e pino-roll
- Jest e Supertest

## Funcionalidades

- Cadastro e login de usuários
- Autenticação por token JWT
- Proteção das rotas de transações
- CRUD de entradas e saídas financeiras
- Transações isoladas por usuário
- Documentação OpenAPI/Swagger
- Logs HTTP e de aplicação

## Pré-requisitos

- Node.js e npm
- PostgreSQL

## Instalação

Na raiz do repositório:

```bash
cd backend
npm install
cp .env.example .env
```

No Windows, caso `cp` não esteja disponível:

```powershell
Copy-Item .env.example .env
```

Configure o arquivo `.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=sua_senha
DB_NAME=gestao_financeira
DB_NAME_TEST=gestao_financeira_test
DB_DIALECT=postgres
JWT_SECRET=uma_chave_secreta_segura
NODE_ENV=development
SERVER_PORT=3000
LOG_LEVEL=debug
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=
```

Em ambiente local, o servidor utiliza `DB_*`. Em produção, o Sequelize usa `DATABASE_URL` quando `NODE_ENV=production`.

## Banco de dados

Crie o banco configurado em `DB_NAME` no PostgreSQL e aplique as migrations:

```bash
npx sequelize-cli db:migrate
```

Para popular dados iniciais, caso necessário:

```bash
npx sequelize-cli db:seed:all
```

## Executando

Regenera o Swagger e inicia em modo de desenvolvimento:

```bash
npm run dev
```

Inicia sem Nodemon:

```bash
npm start
```

URLs locais:

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api-docs`

Para gerar novamente o Swagger sem iniciar o servidor:

```bash
npm run swagger
```

## Rotas

As rotas abaixo devem ser usadas com o prefixo `/api`.

| Método | Rota | Autenticação | Descrição |
|---|---|---:|---|
| POST | `/api/users/register` | Não | Cadastra um usuário |
| POST | `/api/users/login` | Não | Autentica e retorna um token JWT |
| GET | `/api/transacoes` | Sim | Lista as transações do usuário |
| POST | `/api/transacoes` | Sim | Cria uma transação |
| GET | `/api/transacoes/:id` | Sim | Busca uma transação por ID |
| PUT | `/api/transacoes/:id` | Sim | Atualiza uma transação |
| DELETE | `/api/transacoes/:id` | Sim | Exclui uma transação |

Envie o token nas rotas protegidas:

```http
Authorization: Bearer <token>
```

Exemplo de transação:

```json
{
  "descricao": "Salário",
  "valor": 5000,
  "tipo": "entrada",
  "data_transacao": "2026-11-30"
}
```

O campo `tipo` aceita `entrada` e `saida`.

## Testes

```bash
npm test
```

Os testes usam as configurações do ambiente `test` e dependem de um banco PostgreSQL configurado em `DB_NAME_TEST`.

## Estrutura

```text
backend/
├── __tests__/                 # Testes automatizados
├── src/
│   ├── modules/
│   │   ├── users/             # Usuários, autenticação e rotas
│   │   └── controle-financeiro/
│   └── shared/
│       ├── database/          # Conexão, migrations e seeders
│       ├── logger/            # Configuração do Pino
│       └── middlewares/       # Middleware JWT
│   ├── app.js                 # Configuração do Express
│   └── server.js              # Inicialização do servidor
├── .env.example
├── .sequelizerc
├── swagger.js
├── swagger-output.json
└── package.json
```

## Logs

- Desenvolvimento: saída colorida no terminal com `pino-pretty`.
- Produção: arquivos JSON em `backend/logs/app.*.log` e `backend/logs/error.*.log`.
- `app` mantém até 14 arquivos diários e `error` mantém até 30.
