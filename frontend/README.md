# Frontend - Gestão Financeira

Interface web da aplicação de gestão financeira, construída com React e Vite. Ela permite autenticar usuários e gerenciar entradas e saídas em um painel responsivo.

## Tecnologias

- React 19
- Vite 8
- Tailwind CSS 4
- Axios
- Recharts
- Lucide React
- react-to-print
- ESLint

## Funcionalidades

- Cadastro e login de usuários
- Persistência do token JWT no `localStorage`
- Logout automático em respostas de autenticação inválida
- Criação, edição e exclusão de transações
- Filtros por mês, tipo e descrição
- Resumo de entradas, saídas e saldo
- Gráficos de proporção e movimentações por data
- Exportação do relatório em PDF

## Pré-requisitos

- Node.js e npm
- Backend da aplicação em execução

## Instalação

Na raiz do repositório:

```bash
cd frontend
npm install
```

Configure o endereço da API em um arquivo `.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

Se `VITE_API_URL` não for informado, o frontend usa `http://localhost:3000/api` por padrão.

## Executando

```bash
npm run dev
```

A interface fica disponível normalmente em `http://localhost:5173`.

Inicie o backend em `http://localhost:3000` antes de autenticar ou carregar transações.

## Comandos

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm run preview` | Visualiza localmente o build de produção |
| `npm run lint` | Executa o ESLint |

## Integração com a API

A instância Axios em `src/services/api.js`:

- usa `VITE_API_URL` ou o endereço local padrão;
- envia o token salvo em `@Financas:token` no cabeçalho `Authorization`;
- utiliza o formato `Bearer <token>`.

Principais chamadas utilizadas pela interface:

- `POST /users/register`
- `POST /users/login`
- `GET /transacoes`
- `POST /transacoes`
- `PUT /transacoes/:id`
- `DELETE /transacoes/:id`

## Estrutura

```text
frontend/
├── public/                    # Arquivos estáticos
├── src/
│   ├── components/
│   │   └── GraficosFinanceiros.jsx
│   ├── pages/
│   │   ├── Auth.jsx
│   │   └── Dashboard.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
└── vite.config.js
```
