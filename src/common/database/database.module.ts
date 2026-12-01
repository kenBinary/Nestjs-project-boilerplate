import { Migrator } from '@mikro-orm/migrations';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import {
  type DatabaseConfig,
  databaseConfig,
} from '../../config/database.config.js';
import {
  RefreshToken,
  RevokedRefreshTokenFamily,
} from '../../modules/auth/entities/refresh-token.entity.js';
import { TodoItem } from '../../modules/todo-items/entities/todo-item.entity.js';
import { TodoList } from '../../modules/todo-lists/entities/todo-list.entity.js';
import { User } from '../../modules/users/entities/user.entity.js';
import { DomainEventAndAuditSubscriber } from './domain-event-dispatcher.subscriber.js';
import { EntityAuditSubscriber } from './entity-audit.subscriber.js';

@Module({
  imports: [
    ConfigModule.forFeature(databaseConfig),
    MikroOrmModule.forRootAsync({
      driver: PostgreSqlDriver,
      inject: [databaseConfig.KEY],
      useFactory: (db: DatabaseConfig) => ({
        host: db.host,
        port: db.port,
        user: db.user,
        password: db.password,
        dbName: db.dbName,
        entities: [
          User,
          RefreshToken,
          RevokedRefreshTokenFamily,
          TodoList,
          TodoItem,
        ],
        extensions: [Migrator],
        migrations: {
          path: 'dist/migrations',
          pathTs: 'src/migrations',
        },
      }),
    }),
    MikroOrmModule.forFeature([
      User,
      RefreshToken,
      RevokedRefreshTokenFamily,
      TodoList,
      TodoItem,
    ]),
  ],
  providers: [EntityAuditSubscriber, DomainEventAndAuditSubscriber],
  exports: [
    MikroOrmModule,
    EntityAuditSubscriber,
    DomainEventAndAuditSubscriber,
  ],
})
export class DatabaseModule {}
