# NestJS Boilerplate

## About

This repository is a NestJS 12 API built with TypeScript and ES modules. It includes a PostgreSQL-backed sample application with user registration and authentication, todo lists, and todo items. The main libraries are MikroORM 7, Zod, NestJS CQRS, and Vitest.

The code is organized by feature under `src/modules`, with shared database, result, error-handling, and model code under `src/common`. The API uses the `/api` prefix. Interactive API documentation is available through Swagger; see [Running](#running).

## Prerequisites

- Node.js 26.x and pnpm. The required Node.js range is declared in `package.json`; the repository has a `pnpm-lock.yaml`, so use pnpm to install dependencies.
- PostgreSQL 16, either installed locally or started with Docker Compose.
- Docker Compose, if you want to use the included PostgreSQL and pgAdmin services.

## How to run

### Setting environment variables

Create a local `.env` from the checked-in example:

```powershell
Copy-Item .env.example .env
```

Set the connection values to match your PostgreSQL instance. The example values are also used by the included Compose service for local development; do not reuse them in a deployed environment.

| Variable                 | Purpose                | Default / requirement            |
| ------------------------ | ---------------------- | -------------------------------- |
| `NODE_ENV`               | Runtime environment    | `development`                    |
| `PORT`                   | HTTP port              | `3000`                           |
| `DB_HOST`                | PostgreSQL host        | `localhost`                      |
| `DB_PORT`                | PostgreSQL port        | `5432`                           |
| `DB_USER`                | PostgreSQL user        | Required                         |
| `DB_PASSWORD`            | PostgreSQL password    | Required                         |
| `DB_NAME`                | Database name          | Required                         |
| `JWT_ACCESS_SECRET`      | Signs access tokens    | Required; at least 32 characters |
| `JWT_ACCESS_EXPIRES_IN`  | Access-token lifetime  | `15m`                            |
| `JWT_REFRESH_EXPIRES_IN` | Refresh-token lifetime | `7d`                             |

`NODE_ENV` must be `development`, `staging`, or `production`. The app validates its environment on startup.

The example also contains `JWT_REFRESH_SECRET`, but the current application configuration does not read that variable; refresh-token lifetime is controlled by `JWT_REFRESH_EXPIRES_IN`.

### Database

Start the included PostgreSQL service:

```sh
docker compose up -d postgres
```

Wait for the database to report healthy before running migrations or starting the API:

```sh
docker compose ps
```

The Compose file also defines pgAdmin at [http://localhost:5050](http://localhost:5050). Its local development credentials are defined in `docker-compose.yml`.

If you use a separately installed PostgreSQL server, create the database and set the `DB_*` values in `.env` to match it.

### Migrations

MikroORM configuration points to `src/migrations` for TypeScript migrations and `dist/migrations` for compiled migrations. There are currently no migration files checked into this repository.

For a disposable local database, the quickest way to create or update tables from the current entities is:

```sh
pnpm schema:update
```

This updates the database schema directly; it does not create a migration and is not the deployment workflow. For a migration-based setup, run `pnpm migration:create`, review the generated migration in `src/migrations`, then apply it with:

```sh
pnpm migration:up
```

For subsequent entity changes, create and review a migration, commit it, and apply committed migrations with `pnpm migration:up` in each environment. Choose either direct schema update or migrations for a given local database; do not apply a first migration to a database already initialized directly from the same entities without reviewing the migration.

Other migration commands:

```sh
pnpm migration:list
pnpm migration:pending
pnpm migration:down
```

`pnpm migration:fresh` drops and rebuilds the schema from the migration history. `pnpm seed:fresh` also runs the seeder after the reset. These commands are destructive; use them only with a disposable database and after migrations exist. To seed an already initialized local database without resetting it, run `pnpm seed`.

### Running

Install dependencies and start the API in watch mode:

```sh
pnpm install --frozen-lockfile
pnpm start:dev
```

The API listens on `http://localhost:3000` by default, with routes under `/api`. Swagger UI is at [http://localhost:3000/swagger](http://localhost:3000/swagger). Use it to inspect the available routes, request schemas, and responses.

Other useful runtime commands:

```sh
pnpm start          # Start through the Nest CLI
pnpm start:debug    # Watch mode with the Node debugger
pnpm build          # Compile to dist/
pnpm start:prod     # Run the compiled application
```

To run the compiled application, build it first. Set `NODE_ENV=production` and provide production-specific database credentials and a strong access-token secret when deploying.

### Seeding

`pnpm seed` runs `DatabaseSeeder`, which creates or updates a local administrator and creates example todo data when the sample list is absent. The seeder contains a fixed development password; use it only in a local, disposable database and change or remove it before using seeded data in a shared environment.

### Tests and checks

```sh
pnpm test          # Unit tests (*.spec.ts)
pnpm test:e2e      # End-to-end tests (*.e2e-spec.ts)
pnpm test:watch    # Watch tests during development
pnpm test:cov      # Unit tests with coverage
pnpm lint          # Lint with Biome
pnpm check         # Biome checks, including formatting
```

## Architecture overview

### Modules and request flow

`src/app.module.ts` composes the global configuration, database, authentication and authorization, CQRS, and feature modules. The main feature modules are `auth`, `users`, `todo-lists`, and `todo-items`. Controllers handle HTTP concerns; feature code and CQRS handlers contain application behavior.

For todo list and item operations, a request is validated, the controller sends a command or query through the corresponding CQRS bus, and a handler performs the operation using MikroORM. A handler returns a `Result`; the controller maps a successful result to its HTTP status and body, or throws a result exception for the global filter to format.

### Result pattern

`Result<T>` represents expected success and failure outcomes without using exceptions for normal application-level failures. Its factories include `success`, `created`, `noContent`, `invalid`, `notFound`, `conflict`, `unauthorized`, and `unavailable`.

Controllers use `toHttpResult` to map successful result statuses to HTTP responses. Failed results become `ResultException`s. This keeps expected outcomes such as validation failures or missing records explicit in handler return types and centralizes their HTTP mapping.

### Problem Details

The global `UnhandledExceptionFilter` returns errors using the `application/problem+json` media type. It handles failed `Result`s, Zod validation exceptions, Nest HTTP exceptions, and unhandled errors, mapping each to a status, title, detail, and optional field-level errors.

In production, details for critical or otherwise unhandled errors are not returned to clients. Validation errors include field information where available.

### CQRS

Todo list and item writes are modeled as commands and reads as queries, with handlers registered in their feature modules. Controllers dispatch through `CommandBus` and `QueryBus` rather than implementing persistence logic themselves. Todo item domain events are published through the CQRS event bus after MikroORM flushes.

This CQRS usage separates read and write handling in the application code; both currently use the same PostgreSQL database and entity model. It is not a separate read database or event-sourced architecture.

### Validation and persistence

Request DTOs use Zod schemas with `nestjs-zod`; a global `ZodValidationPipe` validates incoming requests. MikroORM connects to PostgreSQL and maps the user, refresh-token, todo-list, and todo-item entities.

Shared database subscribers apply audit fields to auditable entities, convert entity removal into soft deletion for base entities, and dispatch queued domain events after a successful flush.

### Authentication

Authentication uses NestJS authentication and authorization packages. Login and refresh tokens are set as HTTP-only cookies; the cookie `secure` flag is enabled in production. The JWT provider reads the access token from the `access_token` cookie. Feature controllers declare authorization metadata, including an administrator policy for purging todo lists. Swagger documents the API contract and bearer-auth metadata.
