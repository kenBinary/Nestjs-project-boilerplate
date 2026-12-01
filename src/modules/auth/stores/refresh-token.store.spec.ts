import type { AuthenticationStorage } from '@nestjs/authentication';
import { describe, expect, it, vi } from 'vitest';
import {
  RefreshToken,
  RevokedRefreshTokenFamily,
} from '../entities/refresh-token.entity.js';
import { MikroOrmRefreshTokenStore } from './refresh-token.store.js';

describe('MikroOrmRefreshTokenStore', () => {
  const createStorage = () =>
    ({ registerSource: vi.fn() }) as unknown as AuthenticationStorage;

  it('should save refresh token inside a transaction without manual fork or persist', async () => {
    const txEm = {
      nativeDelete: vi.fn().mockResolvedValue(0),
      create: vi.fn(),
    };
    const mockEm = {
      transactional: vi.fn(async (cb: (em: typeof txEm) => Promise<void>) =>
        cb(txEm),
      ),
    } as any;

    const store = new MikroOrmRefreshTokenStore(mockEm, createStorage());
    const now = new Date();
    await store.saveRefreshToken({
      id: 'rt-1',
      familyId: 'fam-1',
      userId: 'user-1',
      createdAt: now,
      expiresAt: new Date(now.getTime() + 1000),
      familyExpiresAt: new Date(now.getTime() + 2000),
    });

    expect(mockEm.transactional).toHaveBeenCalledTimes(1);
    expect(txEm.nativeDelete).toHaveBeenCalledWith(RefreshToken, {
      familyExpiresAt: { $lte: now },
    });
    expect(txEm.create).toHaveBeenCalledWith(
      RefreshToken,
      expect.objectContaining({
        id: 'rt-1',
        familyId: 'fam-1',
        userId: 'user-1',
        usedAt: null,
        claims: null,
      }),
    );
  });

  it('should revoke user refresh token families using upsertMany inside a transaction', async () => {
    const txEm = {
      find: vi
        .fn()
        .mockResolvedValue([
          { familyId: 'fam-1' },
          { familyId: 'fam-2' },
          { familyId: 'fam-1' },
        ]),
      upsertMany: vi.fn().mockResolvedValue([]),
      nativeUpdate: vi.fn().mockResolvedValue(2),
    };
    const mockEm = {
      transactional: vi.fn(async (cb: (em: typeof txEm) => Promise<void>) =>
        cb(txEm),
      ),
    } as any;

    const store = new MikroOrmRefreshTokenStore(mockEm, createStorage());
    await store.revokeUserRefreshTokens('user-1');

    expect(mockEm.transactional).toHaveBeenCalledTimes(1);
    expect(txEm.find).toHaveBeenCalledWith(
      RefreshToken,
      { userId: 'user-1' },
      { fields: ['familyId'] },
    );
    expect(txEm.upsertMany).toHaveBeenCalledWith(RevokedRefreshTokenFamily, [
      { familyId: 'fam-1', revokedAt: expect.any(Date) },
      { familyId: 'fam-2', revokedAt: expect.any(Date) },
    ]);
    expect(txEm.nativeUpdate).toHaveBeenCalledWith(
      RefreshToken,
      { userId: 'user-1', revoked: false },
      { revoked: true },
    );
  });

  it('should revoke refresh token family and mark tokens revoked inside a transaction', async () => {
    const txEm = {
      upsert: vi.fn().mockResolvedValue({}),
      nativeUpdate: vi.fn().mockResolvedValue(1),
    };
    const mockEm = {
      transactional: vi.fn(async (cb: (em: typeof txEm) => Promise<void>) =>
        cb(txEm),
      ),
    } as any;

    const store = new MikroOrmRefreshTokenStore(mockEm, createStorage());
    await store.revokeRefreshTokenFamily('fam-1');

    expect(mockEm.transactional).toHaveBeenCalledTimes(1);
    expect(txEm.upsert).toHaveBeenCalledWith(RevokedRefreshTokenFamily, {
      familyId: 'fam-1',
      revokedAt: expect.any(Date),
    });
    expect(txEm.nativeUpdate).toHaveBeenCalledWith(
      RefreshToken,
      { familyId: 'fam-1', revoked: false },
      { revoked: true },
    );
  });
});
