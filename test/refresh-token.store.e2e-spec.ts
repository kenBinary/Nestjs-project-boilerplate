import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { MikroORM, PostgreSqlDriver } from '@mikro-orm/postgresql';
import { AuthenticationStorage } from '@nestjs/authentication';
import { authenticationStoreContract } from '@nestjs/authentication/testing';
import { afterAll, beforeAll, describe, it } from 'vitest';
import {
  RefreshToken,
  RevokedRefreshTokenFamily,
} from '../src/modules/auth/entities/refresh-token.entity.js';
import { MikroOrmRefreshTokenStore } from '../src/modules/auth/stores/refresh-token.store.js';

describe('MikroOrmRefreshTokenStore (contract)', () => {
  const testSchema = `test_rt_${randomUUID().replace(/-/g, '')}`;
  let orm: MikroORM;

  beforeAll(async () => {
    orm = await MikroORM.init({
      driver: PostgreSqlDriver,
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      user: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD ?? 'Password123!',
      dbName: process.env.DB_NAME ?? 'nestjs_clean_db',
      schema: testSchema,
      entities: [RefreshToken, RevokedRefreshTokenFamily],
    });

    await orm.em.execute(`CREATE SCHEMA IF NOT EXISTS "${testSchema}"`);
    await orm.schema.create();
  });

  afterAll(async () => {
    if (orm) {
      await orm.em.execute(`DROP SCHEMA IF EXISTS "${testSchema}" CASCADE`);
      await orm.close(true);
    }
  });

  async function emptyStore() {
    await orm.em.execute(
      `TRUNCATE TABLE "${testSchema}"."refresh_tokens", "${testSchema}"."revoked_refresh_token_families"`,
    );
    return {
      refreshTokens: new MikroOrmRefreshTokenStore(
        orm.em.fork(),
        new AuthenticationStorage(),
      ),
    };
  }

  for (const c of authenticationStoreContract(emptyStore, {
    contracts: ['refreshTokens'],
    concurrent: true,
  })) {
    it(c.name, c.run);
  }
});
