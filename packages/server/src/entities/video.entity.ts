import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { VideoStatus } from '@miraculous-tv/shared';

/**
 * 视频实体
 *
 * 用户上传的视频记录，包含原始文件信息、转码产物信息和状态。
 *
 * 状态流转见 shared/constants/video-status.ts
 */
@Entity('videos')
export class Video {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 200, comment: '视频标题' })
  title: string;

  @Column({ type: 'varchar', length: 2000, default: '', comment: '视频描述' })
  description: string;

  @Column({
    type: 'varchar',
    length: 500,
    default: '',
    comment: '封面图片 URL（转码后由 worker 回填）',
  })
  cover: string;

  @Column({
    type: 'varchar',
    length: 500,
    default: '',
    comment: 'm3u8 播放地址（转码后由 worker 回填）',
  })
  playUrl: string;

  @Column({ type: 'varchar', length: 500, comment: '原始视频在 OSS 中的 Key' })
  originalKey: string;

  @Column({ type: 'varchar', length: 500, default: '', comment: '转码后 m3u8 在 OSS 中的 Key' })
  m3u8Key: string;

  @Column({ type: 'int', default: 0, comment: '视频时长（秒，转码后由 worker 回填）' })
  duration: number;

  @Column({
    type: 'enum',
    enum: VideoStatus,
    default: VideoStatus.PROCESSING,
    comment: '视频状态',
  })
  status: VideoStatus;

  @Column({ type: 'int', default: 0, comment: '浏览量' })
  viewCount: number;

  @Column({ type: 'int', default: 0, comment: '点赞数' })
  likeCount: number;

  @Column({ type: 'int', default: 0, comment: '评论数' })
  commentCount: number;

  @Index()
  @Column({ type: 'int', name: 'user_id', comment: '上传者 ID' })
  userId: number;

  @Index()
  @Column({ type: 'int', name: 'category_id', nullable: true, comment: '分类 ID' })
  categoryId: number | null;

  @Index()
  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;
}
