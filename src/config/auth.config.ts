import type { Duration } from '@nestjs/authentication';
import { type ConfigType, registerAs } from '@nestjs/config';

export const authConfig = registerAs('auth', () => {
  const accessTokenSecret = process.env.JWT_ACCESS_SECRET;
  if (!accessTokenSecret) {
    throw new Error('JWT_ACCESS_SECRET must be defined');
  }

  return {
    accessTokenSecret,
    accessTokenTtl: (process.env.JWT_ACCESS_EXPIRES_IN ?? '15m') as Duration,
    refreshTokenTtl: (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d') as Duration,
    isProduction: process.env.NODE_ENV === 'production',
  };
});

export type AuthConfig = ConfigType<typeof authConfig>;
