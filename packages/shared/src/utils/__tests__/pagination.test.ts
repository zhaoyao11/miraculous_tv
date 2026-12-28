import { describe, it, expect } from 'vitest';
import { getOffset, getTotalPages, normalizePage, normalizePageSize } from '../pagination';

describe('pagination utils', () => {
  describe('getOffset', () => {
    it('第 1 页 offset 应该为 0', () => {
      expect(getOffset(1, 10)).toBe(0);
    });

    it('第 2 页 offset 应该为 pageSize', () => {
      expect(getOffset(2, 10)).toBe(10);
    });

    it('第 3 页 offset 应该为 2 * pageSize', () => {
      expect(getOffset(3, 10)).toBe(20);
    });

    it('第 5 页每页 20 条 offset 应该为 80', () => {
      expect(getOffset(5, 20)).toBe(80);
    });
  });

  describe('getTotalPages', () => {
    it('总数 0 应该返回 0 页', () => {
      expect(getTotalPages(0, 10)).toBe(0);
    });

    it('总数 10 每页 10 应该返回 1 页', () => {
      expect(getTotalPages(10, 10)).toBe(1);
    });

    it('总数 11 每页 10 应该返回 2 页', () => {
      expect(getTotalPages(11, 10)).toBe(2);
    });

    it('总数 25 每页 10 应该返回 3 页', () => {
      expect(getTotalPages(25, 10)).toBe(3);
    });
  });

  describe('normalizePage', () => {
    it('正常页码应该直接返回', () => {
      expect(normalizePage(1)).toBe(1);
      expect(normalizePage(5)).toBe(5);
    });

    it('字符串数字应该转为数字', () => {
      expect(normalizePage('3')).toBe(3);
    });

    it('负数应该返回默认值 1', () => {
      expect(normalizePage(-1)).toBe(1);
    });

    it('0 应该返回默认值 1', () => {
      expect(normalizePage(0)).toBe(1);
    });

    it('NaN 应该返回默认值 1', () => {
      expect(normalizePage('abc')).toBe(1);
      expect(normalizePage(undefined)).toBe(1);
      expect(normalizePage(null)).toBe(1);
    });

    it('小数应该向下取整', () => {
      expect(normalizePage(3.7)).toBe(3);
    });
  });

  describe('normalizePageSize', () => {
    it('正常值应该直接返回', () => {
      expect(normalizePageSize(10)).toBe(10);
      expect(normalizePageSize(20)).toBe(20);
    });

    it('超过最大值应该被限制为 maxSize', () => {
      expect(normalizePageSize(100, 10, 50)).toBe(50);
    });

    it('负数应该返回默认值', () => {
      expect(normalizePageSize(-1)).toBe(10);
    });

    it('0 应该返回默认值', () => {
      expect(normalizePageSize(0)).toBe(10);
    });

    it('NaN 应该返回默认值', () => {
      expect(normalizePageSize('abc')).toBe(10);
      expect(normalizePageSize(undefined)).toBe(10);
    });

    it('小数应该向下取整', () => {
      expect(normalizePageSize(15.9)).toBe(15);
    });
  });
});
