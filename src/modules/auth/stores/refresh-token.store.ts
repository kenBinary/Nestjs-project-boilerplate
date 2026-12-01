import { EntityManager } from '@mikro-orm/postgresql';
import {
  AuthenticationStorage,
  type RefreshTokenRecord,
  type RefreshTokenStore,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import {
  RefreshToken,
  RevokedRefreshTokenFamily,
} from '../entities/refresh-token.entity.js';

@Injectable()
export class MikroOrmRefreshTokenStore implements RefreshTokenStore {
  constructor(
    private readonly em: EntityManager,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const entity = await this.em.findOne(
      RefreshToken,
      { id },
      { disableIdentityMap: true },
    );
    if (!entity) {
      return undefined;
    }

    const record: RefreshTokenRecord = {
      id: entity.id,
      familyId: entity.familyId,
      userId: entity.userId,
      createdAt: entity.createdAt,
      expiresAt: entity.expiresAt,
      familyExpiresAt: entity.familyExpiresAt,
    };

    if (entity.usedAt) {
      record.usedAt = entity.usedAt;
    }
    if (entity.claims) {
      record.claims = entity.claims;
    }

    return record;
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    await this.em.transactional(async (txEm) => {
      await txEm.nativeDelete(RefreshToken, {
        familyExpiresAt: { $lte: record.createdAt },
      });

      txEm.create(RefreshToken, {
        id: record.id,
        familyId: record.familyId,
        userId: record.userId,
        createdAt: record.createdAt,
        expiresAt: record.expiresAt,
        familyExpiresAt: record.familyExpiresAt,
        usedAt: record.usedAt ?? null,
        claims: record.claims ?? null,
      });
    });
  }

  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const updated = await this.em.nativeUpdate(
      RefreshToken,
      { id, usedAt: null },
      { usedAt: at },
    );
    return updated === 1;
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.em.transactional(async (txEm) => {
      await txEm.upsert(RevokedRefreshTokenFamily, {
        familyId,
        revokedAt: new Date(),
      });
      await txEm.nativeUpdate(
        RefreshToken,
        { familyId, revoked: false },
        { revoked: true },
      );
    });
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    const count = await this.em.count(RevokedRefreshTokenFamily, { familyId });
    return count > 0;
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    await this.em.transactional(async (txEm) => {
      const tokens = await txEm.find(
        RefreshToken,
        { userId },
        { fields: ['familyId'] },
      );
      const familyIds = [...new Set(tokens.map((t) => t.familyId))];
      if (familyIds.length === 0) {
        return;
      }

      const now = new Date();
      await txEm.upsertMany(
        RevokedRefreshTokenFamily,
        familyIds.map((familyId) => ({ familyId, revokedAt: now })),
      );
      await txEm.nativeUpdate(
        RefreshToken,
        { userId, revoked: false },
        { revoked: true },
      );
    });
  }
}
