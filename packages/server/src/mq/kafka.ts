/**
 * Kafka 配置
 *
 * 本地开发环境通过 Docker Compose 启动 Kafka（KRaft 模式，无需 Zookeeper）
 * 生产环境通过 Nacos 获取 Kafka broker 地址
 */

import { Kafka, logLevel } from 'kafkajs';
import { config } from '../config';
import { getLogger } from '../utils/logger';

const logger = getLogger('kafka');

/** Kafka Topic 名称 */
export const KAFKA_TOPICS = {
  /** 转码任务（server → worker） */
  VIDEO_TRANSCODE: 'video-transcode',
  /** 转码结果（worker → server） */
  VIDEO_TRANSCODE_RESULT: 'video-transcode-result',
} as const;

/** 消费者组 */
export const KAFKA_CONSUMER_GROUPS = {
  /** server 消费转码结果 */
  SERVER_GROUP: 'server-group',
} as const;

const kafkaBroker = process.env.KAFKA_BROKER || 'localhost:9092';

logger.info(`Kafka broker: ${kafkaBroker}`);

/** Kafka 客户端实例 */
export const kafka = new Kafka({
  clientId: 'miraculous-tv-server',
  brokers: [kafkaBroker],
  logLevel: config.isDev ? logLevel.INFO : logLevel.WARN,
  retry: {
    initialRetryTime: 3000,
    retries: 8,
  },
});

/** Kafka Producer 单例 */
let producer: ReturnType<typeof kafka.producer> | null = null;

/**
 * 获取 Kafka Producer（懒加载单例）
 *
 * 在首次调用时连接，之后复用同一连接
 */
export async function getProducer() {
  if (!producer) {
    producer = kafka.producer({
      idempotent: true,
      transactionalId: 'server-producer',
    });
    await producer.connect();
    logger.info('Kafka Producer 已连接');
  }
  return producer;
}

/**
 * 发送转码任务消息
 *
 * @param data 转码任务数据
 */
export async function sendTranscodeJob(data: {
  videoId: number;
  originalKey: string;
  title: string;
}): Promise<void> {
  const p = await getProducer();
  await p.send({
    topic: KAFKA_TOPICS.VIDEO_TRANSCODE,
    messages: [
      {
        key: String(data.videoId),
        value: JSON.stringify(data),
      },
    ],
  });
  logger.info(`转码任务已发送: videoId=${data.videoId}, title=${data.title}`);
}

/**
 * 启动转码结果 Consumer
 *
 * 监听 worker 回报的转码结果，更新数据库中的视频记录。
 * 应在应用启动时调用。
 */
export async function startTranscodeResultConsumer(
  onResult: (result: {
    videoId: number;
    status: string;
    playUrl?: string;
    coverUrl?: string;
    duration?: number;
    m3u8Key?: string;
    error?: string;
  }) => Promise<void>,
): Promise<void> {
  const consumer = kafka.consumer({
    groupId: KAFKA_CONSUMER_GROUPS.SERVER_GROUP,
    sessionTimeout: 30000,
  });

  await consumer.connect();
  await consumer.subscribe({
    topic: KAFKA_TOPICS.VIDEO_TRANSCODE_RESULT,
    fromBeginning: false,
  });

  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) => {
      const value = message.value?.toString();
      if (!value) return;

      try {
        const result = JSON.parse(value);
        logger.info(`收到转码结果: videoId=${result.videoId}, status=${result.status}`);

        await onResult(result);

        // 处理成功后手动提交 offset
        await consumer.commitOffsets([{ topic, partition, offset: message.offset }]);
        logger.info(`转码结果已处理并提交: videoId=${result.videoId}`);
      } catch (err) {
        logger.error(`处理转码结果失败: videoId=${value}, error:`, err as Error);
        // 不提交 offset，下次会重新消费
      }
    },
  });

  logger.info('转码结果 Consumer 已启动');
}
