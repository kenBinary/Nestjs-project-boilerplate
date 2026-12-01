import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { DatabaseModule } from './common/database/database.module.js';
import { type AuthConfig, authConfig } from './config/auth.config.js';
import { databaseConfig } from './config/database.config.js';
import { envSchema } from './config/env.schema.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { TodoItemsModule } from './modules/todo-items/todo-items.module.js';
import { TodoListsModule } from './modules/todo-lists/todo-lists.module.js';
import { UsersModule } from './modules/users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validationSchema: envSchema,
      load: [databaseConfig, authConfig],
    }),
    CqrsModule.forRoot(),
    DatabaseModule,
    AuthenticationModule.forRootAsync({
      inject: [authConfig.KEY],
      useFactory: (auth: AuthConfig) => ({
        accessToken: {
          key: auth.accessTokenSecret,
          ttl: auth.accessTokenTtl,
        },
        refreshToken: {
          ttl: auth.refreshTokenTtl,
        },
      }),
    }),
    AuthorizationModule.forRoot(),
    UsersModule,
    AuthModule,
    TodoListsModule,
    TodoItemsModule,
  ],
})
export class AppModule {}
