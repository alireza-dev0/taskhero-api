# TaskHero API

Backend API for TaskHero — manage user accounts, projects, and tasks.

Each user can only access their own projects and tasks.

## Stack

- NestJS 11
- Prisma 7 + PostgreSQL
- JWT (`access_token` cookie, 1-day expiry)
- Passport JWT
- Swagger

## Prerequisites

- Node.js 20+
- pnpm 11
- Docker (for local database)

## Local setup

### 1. Database

From this directory:

```bash
docker compose -f compose.yml up -d
```

PostgreSQL runs on `localhost:5432` (`postgres` / `postgres` / database `taskhero`).

### 2. Environment variables

```bash
cp .env.example .env.development
```

In development, Prisma reads `.env.development`. Set at least:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/taskhero
JWT_SECRET=a-long-random-secret
PORT=7700
FRONT_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Dependencies and migrations

```bash
pnpm install
pnpm prisma:generate
pnpm prisma:migrate:dev
```

### 4. Run

```bash
pnpm start:dev
```

API: [http://localhost:7700](http://localhost:7700)

Swagger: [http://localhost:7700/docs](http://localhost:7700/docs)

Health check: `GET /health`

## Scripts

| Command | Description |
| --- | --- |
| `pnpm start:dev` | Development with watch |
| `pnpm start:debug` | Development with debugger |
| `pnpm build` | Production build |
| `pnpm start:prod` | Run production build |
| `pnpm prisma:generate` | Generate Prisma Client |
| `pnpm prisma:migrate:dev` | Run migrations in development |
| `pnpm prisma:migrate:deploy` | Apply migrations in production |
| `pnpm lint` | Lint |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | E2E tests |

## Authentication

- Sign up: `POST /auth/sign-up` — `name`, `email`, `password`
- Sign in: `POST /auth/sign-in` — `email`, `password`
- Log out: `POST /auth/logout`

The token is stored in an httpOnly cookie named `access_token`. There is no OTP, social login, email verification, or refresh token.

Frontend requests must send credentials (cookies). CORS origins come from `FRONT_URL` (comma-separated for multiple origins). In development, if `FRONT_URL` is empty, all origins are allowed.

## Endpoints

All routes below except auth and health require a valid cookie.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Service health |
| `POST` | `/auth/sign-up` | Sign up |
| `POST` | `/auth/sign-in` | Sign in |
| `POST` | `/auth/logout` | Log out |
| `GET` | `/users/me` | Current user |
| `PATCH` | `/users/me` | Update profile |
| `GET` | `/projects` | List projects |
| `POST` | `/projects` | Create project |
| `GET` | `/projects/:id` | Get project |
| `PATCH` | `/projects/:id` | Update project |
| `DELETE` | `/projects/:id` | Delete project (and its tasks) |
| `GET` | `/projects/:projectId/tasks` | List tasks |
| `POST` | `/projects/:projectId/tasks` | Create task |
| `GET` | `/projects/:projectId/tasks/:id` | Get task |
| `PATCH` | `/projects/:projectId/tasks/:id` | Update task |
| `DELETE` | `/projects/:projectId/tasks/:id` | Delete task |
| `GET` | `/dashboard` | Project and task stats |

Task priority: `LOW` | `MEDIUM` | `HIGH`  
Task status: `TODO` | `IN_PROGRESS` | `DONE`

Validation messages are returned in Persian.

## Architecture

Business logic lives in controllers and talks directly to `PrismaService`. There is no separate service or repository layer.

```
Controller → PrismaService → PostgreSQL
```

## Docker

The API image applies migrations on startup and listens on port `7700`.

To run the full product (API + web), use `docker-compose.yml` at the monorepo root. In production, the database is external — set `DATABASE_URL` in `taskhero-api/.env`.
