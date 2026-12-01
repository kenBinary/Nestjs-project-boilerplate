import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { authConfig } from '../../config/auth.config.js';
import type { User } from '../users/entities/user.entity.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthProvider } from './providers/jwt-auth.provider.js';
import { MikroOrmRefreshTokenStore } from './stores/refresh-token.store.js';

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
  }
}

@Module({
  imports: [UsersModule, ConfigModule.forFeature(authConfig)],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthProvider, MikroOrmRefreshTokenStore],
  exports: [AuthService],
})
export class AuthModule {}
