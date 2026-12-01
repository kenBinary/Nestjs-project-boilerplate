import { PasswordHasher, type TokenService } from '@nestjs/authentication';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { Role } from '../users/enums/roles.enum.js';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  const passwordHasher = new PasswordHasher({ logN: 10 });

  it('should register a new user with hashed password', async () => {
    const findByEmailSpy = vi.fn().mockResolvedValue(null);
    const createSpy = vi.fn().mockResolvedValue({
      id: 1,
      publicId: 'user-public-id-1',
      email: 'test@localhost',
    });
    const mockUsersService = {
      findByEmail: findByEmailSpy,
      create: createSpy,
    } as unknown as UsersService;

    const mockTokenService = {} as unknown as TokenService;

    const authService = new AuthService(
      mockUsersService,
      passwordHasher,
      mockTokenService,
    );

    const result = await authService.register({
      email: 'test@localhost',
      password: 'Password123!',
      roles: [Role.User],
    });

    expect(findByEmailSpy).toHaveBeenCalledWith('test@localhost');
    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'test@localhost',
        passwordHash: expect.any(String),
      }),
    );
    expect(result.userId).toBe('user-public-id-1');
    expect(result.email).toBe('test@localhost');
  });

  it('should throw ConflictException when registering an existing email', async () => {
    const mockUsersService = {
      findByEmail: vi
        .fn()
        .mockResolvedValue({ id: 1, email: 'test@localhost' }),
    } as unknown as UsersService;

    const authService = new AuthService(
      mockUsersService,
      passwordHasher,
      {} as TokenService,
    );

    await expect(
      authService.register({
        email: 'test@localhost',
        password: 'Password123!',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('should login and return issued tokens when password matches', async () => {
    const passwordHash = await passwordHasher.hash('Password123!');
    const mockUser = {
      id: 2,
      publicId: '2',
      email: 'user@localhost',
      passwordHash,
      roles: [Role.User],
    };

    const mockUsersService = {
      findByEmail: vi.fn().mockResolvedValue(mockUser),
    } as unknown as UsersService;

    const issueSpy = vi.fn().mockResolvedValue({
      accessToken: 'access-token-123',
      refreshToken: 'refresh-token-456',
      expiresIn: 900,
    });
    const mockTokenService = {
      issue: issueSpy,
    } as unknown as TokenService;

    const authService = new AuthService(
      mockUsersService,
      passwordHasher,
      mockTokenService,
    );

    const tokens = await authService.login({
      email: 'user@localhost',
      password: 'Password123!',
    });

    expect(tokens.accessToken).toBe('access-token-123');
    expect(tokens.refreshToken).toBe('refresh-token-456');
    expect(tokens.expiresIn).toBe(900);
    expect(issueSpy).toHaveBeenCalledWith('2', {
      method: 'password',
      claims: { amr: ['pwd'] },
    });
  });

  it('should reject login with wrong password after timing-safe verify', async () => {
    const passwordHash = await passwordHasher.hash('Password123!');
    const mockUsersService = {
      findByEmail: vi.fn().mockResolvedValue({
        id: 2,
        email: 'user@localhost',
        passwordHash,
        roles: [Role.User],
      }),
    } as unknown as UsersService;

    const authService = new AuthService(
      mockUsersService,
      passwordHasher,
      {} as TokenService,
    );

    await expect(
      authService.login({
        email: 'user@localhost',
        password: 'WrongPassword!',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should refresh tokens via TokenService', async () => {
    const refreshSpy = vi.fn().mockResolvedValue({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
      expiresIn: 900,
    });
    const authService = new AuthService({} as UsersService, passwordHasher, {
      refresh: refreshSpy,
    } as unknown as TokenService);

    const result = await authService.refreshTokens('old-refresh');
    expect(refreshSpy).toHaveBeenCalledWith('old-refresh');
    expect(result.accessToken).toBe('new-access');
    expect(result.refreshToken).toBe('new-refresh');
  });

  it('should revoke refresh token on logout', async () => {
    const revokeSpy = vi.fn().mockResolvedValue(true);
    const authService = new AuthService({} as UsersService, passwordHasher, {
      revoke: revokeSpy,
    } as unknown as TokenService);

    await authService.logout('some-refresh-token');
    expect(revokeSpy).toHaveBeenCalledWith('some-refresh-token');
  });
});
