/**
 * TypeORM 数据源配置
 *
 * 开发环境使用 synchronize:true 自动同步表结构（方便调试）
 * 生产环境关闭 synchronize，使用 migration 管理表结构变更
 */

import { DataSource } from 'typeorm';
import { config } from './config';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: config.db.host,
  port: config.db.port,
  username: config.db.username,
  password: config.db.password,
  database: config.db.database,
  synchronize: config.isDev,
  logging: config.isDev,
  entities: [__dirname + '/entities/*.{ts,js}'],
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  subscribers: [__dirname + '/subscribers/*.{ts,js}'],
});
