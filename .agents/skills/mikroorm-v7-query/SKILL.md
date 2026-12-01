---
name: mikroorm-v7-query
description: Preferred patterns for querying, mutating, and managing transactions in MikroORM v7 with NestJS v12. Use whenever writing or editing database queries, mutations, custom repositories, transactions, or service-layer data access code.
---

# MikroORM v7 + NestJS v12 Data Access Best Practices

Follow these conventions when writing database access code in this codebase. MikroORM v7 introduced breaking changes from v5/v6—never use the legacy APIs listed in the Anti-Patterns section below.

## 1. Core Architecture: `EntityManager` vs `EntityRepository`

- **Import `EntityManager` and `EntityRepository` from the driver package** (e.g., `@mikro-orm/postgresql`, `@mikro-orm/mysql`, `@mikro-orm/sqlite`, or `@mikro-orm/sql`), **never** from `@mikro-orm/core`. Driver packages expose `.createQueryBuilder()` and `.getKysely()`.
- **All mutations go through `EntityManager`.** `EntityRepository` does not have `persist()`, `remove()`, or `flush()` methods.
- **Keep `EntityRepository` optional and query-focused.** Inject `EntityManager` directly for simple CRUD services. Use `@InjectRepository(Entity)` or a custom `EntityRepository<T>` subclass only to avoid repeating the entity class on reads or to encapsulate complex QueryBuilder/Kysely queries.
- **HTTP Request Isolation is automatic.** HTTP requests run inside an active `RequestContext`, so injecting the global `EntityManager` or repositories into singleton NestJS services safely delegates to the per-request Identity Map.

## 2. Querying Entities

### Standard Queries

Use `em.find()`, `em.findOne()`, or `em.findOneOrFail()` (or the equivalent methods on an injected `EntityRepository`).

- Always pass the entity class (string entity names like `em.find('User')` were removed in v7).
- `LoadStrategy.BALANCED` is the default in v7 (joins to-one relations, runs separate `IN` queries for to-many collections).

```ts
async findActiveWithPosts(orgId: number) {
  return this.userRepo.find(
    { org: orgId, isActive: true },
    {
      populate: ['posts'],
      fields: ['id', 'email', 'posts.title'],
      orderBy: { createdAt: 'DESC' },
    },
  );
}
```

### Complex Queries (QueryBuilder & Kysely)

Encapsulate non-trivial SQL in a custom `EntityRepository<T>` subclass.

- **QueryBuilder:** In v7, `QueryBuilder` is no longer directly awaitable. Always terminate with `.getResult()`, `.getSingleResult()`, or `.execute()`.
- **Kysely:** Use `this.em.getKysely()` for type-safe SQL queries; it automatically participates in MikroORM's active transaction context.

```ts
// Inside a custom EntityRepository<User>
async findStatsByOrg(orgId: number) {
  return this.createQueryBuilder('u')
    .select(['u.id', 'u.email'])
    .where({ org: orgId })
    .getResult();
}
```

## 3. Mutating Entities

### Create

`persistOnCreate` is `true` by default in v7, so `em.create()` automatically marks the entity as managed/persisted.

```ts
async create(dto: CreateUserDto): Promise<User> {
  const user = this.em.create(User, {
    email: dto.email,
    name: dto.name,
    organization: this.em.getReference(Organization, dto.organizationId),
  });

  await this.em.flush();
  return user;
}
```

*(If instantiating manually via `new User()`, you must call `this.em.persist(user)` before `await this.em.flush()`.)*

### Update (Unit of Work)

Load the entity, mutate properties or use `em.assign()`, and call `em.flush()`. Do not call `em.persist()` again on already-managed entities.

```ts
async update(id: number, dto: UpdateUserDto): Promise<User> {
  const user = await this.em.findOneOrFail(User, id);
  this.em.assign(user, dto);
  await this.em.flush();
  return user;
}
```

- **Note on `FlushMode.AUTO`:** Explicit `await em.flush()` always detects changes on managed entities. If `flushMode: 'auto'` is enabled, scalar changes require an explicit `em.persist(entity)` to trigger auto-flush before subsequent queries.
- **Atomic / Bulk updates without loading:**
  - With hooks:

    ```ts
    const ref = this.em.getReference(User, id);
    this.em.assign(ref, { loginCount: raw('login_count + 1') });
    await this.em.flush();
    ```

  - Without hooks (bulk SQL):

    ```ts
    await this.em.nativeUpdate(User, { isActive: false }, { status: 'archived' });
    ```

### Delete

`removeAndFlush()` was removed in v7. Chain `.remove(...).flush()`, or use `nativeDelete()` for bulk deletes without loading.

```ts
async remove(id: number): Promise<void> {
  const ref = this.em.getReference(User, id);
  await this.em.remove(ref).flush();
}
```

### Transactions

`em.flush()` runs all queued Unit of Work writes inside an implicit transaction. For multi-step operations, pessimistic locking, or mixed ORM + Kysely writes, use `em.transactional()`:

```ts
async transfer(fromId: number, toId: number, amount: number): Promise<void> {
  await this.em.transactional(async (txEm) => {
    // Always use `txEm` inside this callback, never `this.em`
    const from = await txEm.findOneOrFail(Account, fromId, {
      lockMode: LockMode.PESSIMISTIC_WRITE,
    });
    const to = await txEm.findOneOrFail(Account, toId, {
      lockMode: LockMode.PESSIMISTIC_WRITE,
    });

    from.balance -= amount;
    to.balance += amount;
    // `txEm.flush()` executes automatically when the callback resolves
  });
}
```

## Using `em.fork()` (When to Use vs. Avoid)

- **DO NOT call `em.fork()` in standard HTTP services.** `MikroOrmModule.forRoot(config)` automatically creates a per-request fork via `RequestContext` (`AsyncLocalStorage`); injected `this.em` and `@InjectRepository()` already isolate each HTTP request.
- **Never mix entities across forks.** A manual `em.fork()` creates a separate Identity Map (`clear: true`) and opts out of `AsyncLocalStorage` context resolution. Entities loaded on `fork` must be mutated/flushed via `fork`, not `this.em` or an injected repository.
- **DO use `em.fork()` for:**
  1. **Concurrent / `Promise.all` DB work:** Give each parallel branch its own `const fork = this.em.fork()` (or `em.transactional(..., { clear: true })`) so Identity Maps do not collide.
  2. **Large batch loops:** Fork per chunk inside cron/queue jobs (or call `this.em.clear()` per chunk) to avoid Identity Map memory bloat.
  3. **Per-fork isolation overrides (v7/v7.1+):**
     - Multi-tenant schemas: `em.fork({ schema })` *(strictly allowlist `schema` names before passing to MikroORM)*.
     - Row-Level Security: `em.fork({ session: { 'app.tenant_id': id } })` (Postgres/MySQL/MSSQL).
     - Query cancellation (v7.1+): `em.fork({ signal, inflightQueryAbortStrategy: 'cancel query' })`.
     - If downstream injected services/repositories should inherit a tenant/session fork, bind it via `RequestContext.create(fork, () => ...)` rather than passing the fork manually everywhere.
  4. **Background jobs vs. scripts:** For NestJS cron/BullMQ handlers, prefer `@CreateRequestContext()` (imported from `@mikro-orm/decorators/legacy`, and **must** decorate an `async` method in v7) or `@EnsureRequestContext()`. Use `orm.em.fork()` directly in standalone scripts and tests.

## 4. Non-HTTP Contexts & Serialization

- **Cron Jobs, Queues, CLI, Lifecycle Hooks:** HTTP `RequestContext` does not apply outside HTTP requests. Inject `private readonly orm: MikroORM` and decorate the top-level handler with `@CreateRequestContext()`, or wrap execution with `RequestContext.create(this.orm.em, fn)`.
- **Entity Serialization:** Never use NestJS's `ClassSerializerInterceptor` on MikroORM entities (it breaks on `Reference` and `Collection` wrappers). Return mapped DTOs or use `serialize(entity)` / `wrap(entity).toObject()`.

## 5. Anti-Patterns (Removed or Forbidden in v7)

- **DO NOT** import `EntityManager` or `EntityRepository` from `@mikro-orm/core` (import from the driver package instead).
- **DO NOT** call `persistAndFlush()` or `removeAndFlush()` (removed in v7; use `em.persist(e).flush()` / `em.remove(e).flush()`).
- **DO NOT** `await` a `QueryBuilder` directly (removed in v7; always call `.getResult()`, `.getSingleResult()`, or `.execute()`).
- **DO NOT** pass entity names as strings (`em.find('User')` was removed in v7).
- **DO NOT** call `this.em` inside an `em.transactional(async (txEm) => ...)` callback; always use `txEm`.
```

