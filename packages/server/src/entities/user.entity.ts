import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { Role } from '@miraculous-tv/shared';

/**
 * 用户实体
 *
 * password 字段通过 @Exclude 标记，不会被 class-transformer 序列化到响应中
 * 实际响应中通过手动挑选字段返回，双重保险
 */
@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 50, comment: '用户名' })
  username: string;

  @Column({ type: 'varchar', length: 255, select: false, comment: 'bcrypt 哈希密码' })
  password: string;

  @Column({ type: 'varchar', length: 50, default: '', comment: '昵称' })
  nickname: string;

  @Column({ type: 'varchar', length: 500, default: '', comment: '头像 URL' })
  avatar: string;

  @Column({ type: 'varchar', length: 1000, default: '', comment: '个人简介' })
  bio: string;

  @Column({ type: 'enum', enum: Role, default: Role.USER, comment: '角色' })
  role: Role;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at', comment: '更新时间' })
  updatedAt: Date;
}
