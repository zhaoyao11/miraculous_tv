import { describe, it, expect } from 'vitest';
import { VideoStatus } from '../video-status';

describe('VideoStatus', () => {
  it('应该包含所有 9 个状态', () => {
    expect(VideoStatus.PROCESSING).toBe('PROCESSING');
    expect(VideoStatus.DRAFT).toBe('DRAFT');
    expect(VideoStatus.PENDING_REVIEW).toBe('PENDING_REVIEW');
    expect(VideoStatus.PENDING_MANUAL).toBe('PENDING_MANUAL');
    expect(VideoStatus.PUBLISHED).toBe('PUBLISHED');
    expect(VideoStatus.PRIVATE).toBe('PRIVATE');
    expect(VideoStatus.UNPUBLISHED).toBe('UNPUBLISHED');
    expect(VideoStatus.REJECTED).toBe('REJECTED');
    expect(VideoStatus.FAILED).toBe('FAILED');
  });

  it('枚举值数量应该为 9', () => {
    const values = Object.values(VideoStatus);
    expect(values).toHaveLength(9);
  });

  it('所有枚举值应该为大写', () => {
    const values = Object.values(VideoStatus);
    for (const v of values) {
      expect(v).toBe(v.toUpperCase());
    }
  });

  it('枚举值不应该重复', () => {
    const values = Object.values(VideoStatus);
    const unique = new Set(values);
    expect(unique.size).toBe(values.length);
  });
});
