# API de Gerenciamento de Tarefas

API REST para gerenciamento de tarefas de um time. Usuarios podem criar contas, autenticar-se com JWT e gerenciar tarefas atribuindo-as a membros do time, classificando-as por status e prioridade.

## Tecnologias

- Node.js
- TypeScript
- Express
- Knex
- SQLite
- Zod
- JWT (jsonwebtoken)
- bcryptjs

## Requisitos

- Node.js instalado
- npm instalado

## Como executar

Instale as dependencias:

```bash
npm install
```

Copie o arquivo de variaveis de ambiente e ajuste o `JWT_SECRET`:

```bash
cp .env.example .env
```

Execute as migrations:

```bash
npm run knex -- migrate:latest
```

Execute os seeds (cria usuarios e tarefas de exemplo):

```bash
npm run knex -- seed:run
```

Inicie o servidor em modo desenvolvimento:

```bash
npm run dev
```

A API ficara disponivel em:

```text
http://localhost:3333
```

## Variaveis de ambiente

| Variavel | Descricao | Padrao |
| --- | --- | --- |
| `PORT` | Porta em que o servidor sobe | `3333` |
| `JWT_SECRET` | Chave usada para assinar os tokens JWT | obrigatoria |
| `JWT_EXPIRES_IN` | Tempo de expiracao do token | `1d` |

## Scripts

| Comando | Descricao |
| --- | --- |
| `npm run dev` | Inicia o servidor com `tsx watch` |
| `npm run build` | Compila o TypeScript para a pasta `dist` |
| `npm start` | Executa a versao compilada |
| `npm run knex -- migrate:latest` | Executa as migrations |
| `npm run knex -- seed:run` | Executa os seeds |

## Autenticacao

A maioria das rotas exige um token JWT enviado no header `Authorization`:

```text
Authorization: Bearer <token>
```

O token e obtido atraves da rota de login (`POST /sessions`).

## Rotas

### Usuarios

| Metodo | Rota | Autenticado | Descricao |
| --- | --- | --- | --- |
| `POST` | `/users` | Nao | Cria uma conta de usuario |
| `GET` | `/users` | Sim | Lista os membros do time |

Exemplo de criacao de usuario:

```json
{
  "name": "Maria Silva",
  "email": "maria@example.com",
  "password": "123456"
}
```

### Sessao (login)

| Metodo | Rota | Autenticado | Descricao |
| --- | --- | --- | --- |
| `POST` | `/sessions` | Nao | Autentica o usuario e retorna um token JWT |

Exemplo de login:

```json
{
  "email": "maria@example.com",
  "password": "123456"
}
```

Resposta:

```json
{
  "user": {
    "id": 1,
    "name": "Maria Silva",
    "email": "maria@example.com"
  },
  "token": "..."
}
```

### Tarefas

Todas as rotas de tarefas exigem autenticacao.

| Metodo | Rota | Descricao |
| --- | --- | --- |
| `GET` | `/tasks` | Lista tarefas |
| `GET` | `/tasks?status=pending` | Filtra tarefas por status (`pending`, `in_progress`, `done`) |
| `GET` | `/tasks?priority=high` | Filtra tarefas por prioridade (`low`, `medium`, `high`) |
| `GET` | `/tasks?assigned_to=1` | Filtra tarefas atribuidas a um usuario |
| `GET` | `/tasks/:id` | Exibe uma tarefa |
| `POST` | `/tasks` | Cria uma tarefa |
| `PUT` | `/tasks/:id` | Atualiza uma tarefa |
| `PATCH` | `/tasks/:id/status` | Atualiza apenas o status da tarefa (progresso) |
| `DELETE` | `/tasks/:id` | Remove uma tarefa |

Exemplo de criacao de tarefa:

```json
{
  "title": "Implementar autenticacao",
  "description": "Criar rotas de cadastro e login com JWT",
  "priority": "high",
  "assigned_to": 2
}
```

Exemplo de atualizacao de status:

```json
{
  "status": "in_progress"
}
```

## Banco de dados

O projeto usa SQLite com Knex. O arquivo local do banco fica em `src/database/database.db` e nao e versionado no GitHub. Para recriar o banco, execute as migrations e os seeds.

## Estrutura

```text
src/
  config/
  controllers/
  database/
    migrations/
    seeds/
  middlewares/
  routes/
  types/
  utils/
```

## Build

Para gerar a versao compilada:

```bash
npm run build
```

Depois execute:

```bash
npm start
```
