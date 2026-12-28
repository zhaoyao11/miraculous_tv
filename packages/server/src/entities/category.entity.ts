import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * 分类实体
 *
 * 视频分类，由管理员管理。视频上传时可选关联一个分类。
 */
@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50, comment: '分类名称' })
  name: string;

  @Column({ type: 'int', default: 0, comment: '排序权重（越小越靠前）' })
  sort: number;

  @Column({ type: 'boolean', default: true, comment: '是否在前台展示（false 则不返回给客户端）' })
  visible: boolean;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;
}
