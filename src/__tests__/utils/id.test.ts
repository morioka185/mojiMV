import { describe, it, expect } from 'vitest';
import { generateId, generateShortId } from '../../utils/id';

describe('id utilities', () => {
  describe('generateId', () => {
    describe('正常系', () => {
      it('UUID形式の文字列を返す', () => {
        const id = generateId();

        // UUID v4の形式: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        expect(id).toMatch(uuidRegex);
      });

      it('36文字の長さを持つ', () => {
        const id = generateId();

        expect(id).toHaveLength(36);
      });

      it('毎回異なるIDを生成する', () => {
        const id1 = generateId();
        const id2 = generateId();
        const id3 = generateId();

        expect(id1).not.toBe(id2);
        expect(id2).not.toBe(id3);
        expect(id1).not.toBe(id3);
      });

      it('100個のIDがすべてユニークである', () => {
        const ids = new Set<string>();

        for (let i = 0; i < 100; i++) {
          ids.add(generateId());
        }

        expect(ids.size).toBe(100);
      });
    });
  });

  describe('generateShortId', () => {
    describe('正常系', () => {
      it('8文字の文字列を返す', () => {
        const shortId = generateShortId();

        expect(shortId).toHaveLength(8);
      });

      it('16進数文字のみを含む', () => {
        const shortId = generateShortId();

        const hexRegex = /^[0-9a-f]{8}$/i;
        expect(shortId).toMatch(hexRegex);
      });

      it('毎回異なるIDを生成する', () => {
        const id1 = generateShortId();
        const id2 = generateShortId();
        const id3 = generateShortId();

        expect(id1).not.toBe(id2);
        expect(id2).not.toBe(id3);
        expect(id1).not.toBe(id3);
      });

      it('100個のIDがすべてユニークである', () => {
        const ids = new Set<string>();

        for (let i = 0; i < 100; i++) {
          ids.add(generateShortId());
        }

        expect(ids.size).toBe(100);
      });
    });

    describe('エッジケース', () => {
      it('generateIdの最初の8文字と一致する形式', () => {
        // generateShortIdはUUIDの最初の8文字を使うため、
        // その形式は16進数であるはず
        const shortId = generateShortId();

        // ハイフンを含まないことを確認
        expect(shortId).not.toContain('-');

        // 小文字の16進数であることを確認
        expect(shortId).toMatch(/^[0-9a-f]+$/);
      });
    });
  });
});
