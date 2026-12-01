import {
  AuthenticationError,
  AuthenticationProvider,
  AuthenticationRegistry,
  type AuthenticationResult,
  type JwtClaims,
  JwtError,
  JwtVerifier,
} from '@nestjs/authentication';
import { type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { type AuthConfig, authConfig } from '../../../config/auth.config.js';
import type { User } from '../../users/entities/user.entity.js';
import { UsersService } from '../../users/users.service.js';

export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';

export function getCookieValue(
  req: Request | undefined,
  name: string,
): string | undefined {
  const cookies = (req as Request & { cookies?: Record<string, string> })
    ?.cookies;
  if (cookies?.[name]) {
    return cookies[name];
  }

  const header = req?.headers?.cookie;
  if (!header) {
    return undefined;
  }

  for (const part of header.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    if (key === name) {
      const raw = part.slice(eqIndex + 1).trim();
      try {
        return decodeURIComponent(raw);
      } catch {
        return undefined;
      }
    }
  }

  return undefined;
}

@Injectable()
export class JwtAuthProvider extends AuthenticationProvider<User, JwtClaims> {
  private readonly verifier: JwtVerifier;

  constructor(
    private readonly usersService: UsersService,
    @Inject(authConfig.KEY) authCfg: AuthConfig,
    registry: AuthenticationRegistry,
  ) {
    super();
    this.verifier = new JwtVerifier({
      key: authCfg.accessTokenSecret,
    });
    registry.registerProvider(this);
  }

  async authenticate(
    context: ExecutionContext,
  ): Promise<AuthenticationResult<User, JwtClaims> | null> {
    const token = this.extractToken(context);
    if (!token) {
      return null;
    }

    let claims: JwtClaims;
    try {
      claims = await this.verifier.verify(token);
    } catch (error) {
      if (error instanceof JwtError) {
        this.reject(error.message);
      }
      throw error;
    }

    const userId = claims.sub;
    if (!userId) {
      this.reject('invalid subject');
    }
    const user = await this.usersService.findById(userId);
    if (!user) {
      this.reject('unknown subject');
    }

    return { user, session: claims };
  }

  private extractToken(context: ExecutionContext): string | undefined {
    if (context.getType() === 'http') {
      const req = context.switchToHttp().getRequest<Request>();
      return getCookieValue(req, ACCESS_TOKEN_COOKIE);
    }

    return undefined;
  }

  private reject(description: string): never {
    throw new AuthenticationError(description);
  }
}
