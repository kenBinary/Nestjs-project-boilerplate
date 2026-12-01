import { describe, expect, it, vi } from 'vitest';
import { User } from './entities/user.entity.js';
import { Role } from './enums/roles.enum.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  it('should find a user by publicId via EntityManager', async () => {
    const mockUser = { id: 1, publicId: 'user-uuid', email: 'a@example.com' };
    const mockEm = {
      findOne: vi.fn().mockResolvedValue(mockUser),
    } as any;

    const service = new UsersService(mockEm);
    const result = await service.findById('user-uuid');

    expect(mockEm.findOne).toHaveBeenCalledWith(User, {
      publicId: 'user-uuid',
    });
    expect(result).toBe(mockUser);
  });

  it('should find a user by email via EntityManager', async () => {
    const mockUser = { id: 1, email: 'a@example.com' };
    const mockEm = {
      findOne: vi.fn().mockResolvedValue(mockUser),
    } as any;

    const service = new UsersService(mockEm);
    const result = await service.findByEmail('a@example.com');

    expect(mockEm.findOne).toHaveBeenCalledWith(User, {
      email: 'a@example.com',
    });
    expect(result).toBe(mockUser);
  });

  it('should create and flush a user via EntityManager', async () => {
    const createdUser = {
      email: 'new@example.com',
      roles: [Role.User],
    };
    const mockEm = {
      create: vi.fn().mockReturnValue(createdUser),
      flush: vi.fn().mockResolvedValue(undefined),
    } as any;

    const service = new UsersService(mockEm);
    const result = await service.create({
      email: 'new@example.com',
      passwordHash: 'hashed-pw',
    });

    expect(mockEm.create).toHaveBeenCalledWith(
      User,
      expect.objectContaining({
        email: 'new@example.com',
        passwordHash: 'hashed-pw',
        roles: [Role.User],
        publicId: expect.any(String),
      }),
    );
    expect(mockEm.flush).toHaveBeenCalled();
    expect(result).toBe(createdUser);
  });
});
