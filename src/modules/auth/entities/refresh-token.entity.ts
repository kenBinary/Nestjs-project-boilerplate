import { defineEntity, p } from '@mikro-orm/core';

export const RefreshTokenSchema = defineEntity({
  name: 'RefreshToken',
  tableName: 'refresh_tokens',
  properties: {
    id: p.string().primary(),
    familyId: p.string().index(),
    userId: p.string().index(),
    createdAt: p.datetime().columnType('timestamptz'),
    expiresAt: p.datetime().columnType('timestamptz'),
    familyExpiresAt: p.datetime().columnType('timestamptz').index(),
    usedAt: p.datetime().columnType('timestamptz').nullable(),
    revoked: p.boolean().default(false),
    claims: p.json<Record<string, unknown>>().nullable(),
  },
});

export class RefreshToken extends RefreshTokenSchema.class {}

RefreshTokenSchema.setClass(RefreshToken);

export const RevokedRefreshTokenFamilySchema = defineEntity({
  name: 'RevokedRefreshTokenFamily',
  tableName: 'revoked_refresh_token_families',
  properties: {
    familyId: p.string().primary(),
    revokedAt: p
      .datetime()
      .columnType('timestamptz')
      .onCreate(() => new Date()),
  },
});

export class RevokedRefreshTokenFamily extends RevokedRefreshTokenFamilySchema.class {}

RevokedRefreshTokenFamilySchema.setClass(RevokedRefreshTokenFamily);
