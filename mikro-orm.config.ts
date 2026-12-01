import { Migrator } from '@mikro-orm/migrations';
import { defineConfig } from '@mikro-orm/postgresql';
import { SeedManager } from '@mikro-orm/seeder';
import { config } from 'dotenv';
import {
  RefreshToken,
  RevokedRefreshTokenFamily,
} from './src/modules/auth/entities/refresh-token.entity.js';
import { TodoItem } from './src/modules/todo-items/entities/todo-item.entity.js';
import { TodoList } from './src/modules/todo-lists/entities/todo-list.entity.js';
import { User } from './src/modules/users/entities/user.entity.js';

config();

export default defineConfig({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  user: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'Password123!',
  dbName: process.env.DB_NAME ?? 'nestjs_clean_db',
  entities: [User, RefreshToken, RevokedRefreshTokenFamily, TodoList, TodoItem],
  extensions: [Migrator, SeedManager],
  migrations: {
    path: 'dist/migrations',
    pathTs: 'src/migrations',
  },
  seeder: {
    path: './src/common/database/seeders',
    pathTs: './src/common/database/seeders',
    defaultSeeder: 'DatabaseSeeder',
    glob: '!(*.d).{js,ts}',
    emit: 'ts',
    fileName: (className: string) => className,
  },
});
