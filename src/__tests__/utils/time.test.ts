import { describe, it, expect } from 'vitest';
import {
  formatTime,
  parseTime,
  frameToSeconds,
  secondsToFrame,
  roundTime,
  clampTime,
} from '../../utils/time';

describe('time utilities', () => {
  describe('formatTime', () => {
    describe('正常系', () => {
      it('0秒を正しくフォーマットする', () => {
        expect(formatTime(0)).toBe('00:00.00');
      });

      it('秒のみの値を正しくフォーマットする', () => {
        expect(formatTime(30)).toBe('00:30.00');
      });

      it('分と秒の値を正しくフォーマットする', () => {
        expect(formatTime(65)).toBe('01:05.00');
      });

      it('小数点以下を含む値を正しくフォーマットする', () => {
        expect(formatTime(65.5)).toBe('01:05.50');
      });

      it('3分を超える値を正しくフォーマットする', () => {
        expect(formatTime(185.25)).toBe('03:05.25');
      });

      it('10分を超える値を正しくフォーマットする', () => {
        expect(formatTime(605.99)).toBe('10:05.99');
      });
    });

    describe('エッジケース', () => {
      it('負の値を渡すと00:00.00を返す', () => {
        expect(formatTime(-10)).toBe('00:00.00');
      });

      it('Infinityを渡すと00:00.00を返す', () => {
        expect(formatTime(Infinity)).toBe('00:00.00');
      });

      it('NaNを渡すと00:00.00を返す', () => {
        expect(formatTime(NaN)).toBe('00:00.00');
      });

      it('非常に大きな値でも正しくフォーマットする', () => {
        expect(formatTime(3600)).toBe('60:00.00');
      });
    });
  });

  describe('parseTime', () => {
    describe('正常系', () => {
      it('"00:00.00"を0に変換する', () => {
        expect(parseTime('00:00.00')).toBe(0);
      });

      it('"01:05.50"を65.5に変換する', () => {
        expect(parseTime('01:05.50')).toBe(65.5);
      });

      it('"00:30.00"を30に変換する', () => {
        expect(parseTime('00:30.00')).toBe(30);
      });

      it('"10:05.99"を605.99に変換する', () => {
        expect(parseTime('10:05.99')).toBe(605.99);
      });

      it('小数点以下なしのフォーマットもパースできる', () => {
        expect(parseTime('01:30')).toBe(90);
      });

      it('前後のスペースを無視する', () => {
        expect(parseTime('  01:05.50  ')).toBe(65.5);
      });

      it('1桁の小数点も正しくパースする', () => {
        expect(parseTime('01:05.5')).toBe(65.5);
      });
    });

    describe('エラーケース', () => {
      it('空文字列でエラーを投げる', () => {
        expect(() => parseTime('')).toThrow('Invalid time string');
      });

      it('不正なフォーマットでエラーを投げる', () => {
        expect(() => parseTime('invalid')).toThrow('Invalid time format');
      });

      it('秒が60以上の場合エラーを投げる', () => {
        expect(() => parseTime('01:60.00')).toThrow('Invalid seconds value');
      });

      it('コロンがない場合エラーを投げる', () => {
        expect(() => parseTime('0100.00')).toThrow('Invalid time format');
      });

      it('数値でない値でエラーを投げる', () => {
        expect(() => parseTime('ab:cd.ef')).toThrow('Invalid time format');
      });
    });
  });

  describe('frameToSeconds', () => {
    describe('正常系', () => {
      it('30fpsで0フレームは0秒', () => {
        expect(frameToSeconds(0, 30)).toBe(0);
      });

      it('30fpsで30フレームは1秒', () => {
        expect(frameToSeconds(30, 30)).toBe(1);
      });

      it('30fpsで90フレームは3秒', () => {
        expect(frameToSeconds(90, 30)).toBe(3);
      });

      it('60fpsで120フレームは2秒', () => {
        expect(frameToSeconds(120, 60)).toBe(2);
      });

      it('24fpsで48フレームは2秒', () => {
        expect(frameToSeconds(48, 24)).toBe(2);
      });
    });

    describe('エッジケース', () => {
      it('負のフレーム番号は0を返す', () => {
        expect(frameToSeconds(-10, 30)).toBe(0);
      });

      it('NaNのフレーム番号は0を返す', () => {
        expect(frameToSeconds(NaN, 30)).toBe(0);
      });

      it('Infinityのフレーム番号は0を返す', () => {
        expect(frameToSeconds(Infinity, 30)).toBe(0);
      });
    });

    describe('エラーケース', () => {
      it('fpsが0でエラーを投げる', () => {
        expect(() => frameToSeconds(30, 0)).toThrow('FPS must be greater than 0');
      });

      it('fpsが負でエラーを投げる', () => {
        expect(() => frameToSeconds(30, -30)).toThrow('FPS must be greater than 0');
      });
    });
  });

  describe('secondsToFrame', () => {
    describe('正常系', () => {
      it('30fpsで0秒は0フレーム', () => {
        expect(secondsToFrame(0, 30)).toBe(0);
      });

      it('30fpsで1秒は30フレーム', () => {
        expect(secondsToFrame(1, 30)).toBe(30);
      });

      it('30fpsで3秒は90フレーム', () => {
        expect(secondsToFrame(3, 30)).toBe(90);
      });

      it('60fpsで2秒は120フレーム', () => {
        expect(secondsToFrame(2, 60)).toBe(120);
      });

      it('小数秒は切り捨てられる', () => {
        expect(secondsToFrame(1.5, 30)).toBe(45);
      });

      it('端数は切り捨てられる', () => {
        expect(secondsToFrame(1.1, 30)).toBe(33);
      });
    });

    describe('エッジケース', () => {
      it('負の秒数は0を返す', () => {
        expect(secondsToFrame(-10, 30)).toBe(0);
      });

      it('NaNの秒数は0を返す', () => {
        expect(secondsToFrame(NaN, 30)).toBe(0);
      });

      it('Infinityの秒数は0を返す', () => {
        expect(secondsToFrame(Infinity, 30)).toBe(0);
      });
    });

    describe('エラーケース', () => {
      it('fpsが0でエラーを投げる', () => {
        expect(() => secondsToFrame(3, 0)).toThrow('FPS must be greater than 0');
      });

      it('fpsが負でエラーを投げる', () => {
        expect(() => secondsToFrame(3, -30)).toThrow('FPS must be greater than 0');
      });
    });
  });

  describe('roundTime', () => {
    describe('正常系', () => {
      it('デフォルトで小数点2桁に丸める', () => {
        expect(roundTime(1.234)).toBe(1.23);
      });

      it('precision=0で整数に丸める', () => {
        expect(roundTime(1.6, 0)).toBe(2);
      });

      it('precision=1で小数点1桁に丸める', () => {
        expect(roundTime(1.234, 1)).toBe(1.2);
      });

      it('precision=3で小数点3桁に丸める', () => {
        expect(roundTime(1.2345, 3)).toBe(1.235);
      });

      it('0を正しく丸める', () => {
        expect(roundTime(0)).toBe(0);
      });
    });

    describe('エッジケース', () => {
      it('NaNを渡すと0を返す', () => {
        expect(roundTime(NaN)).toBe(0);
      });

      it('Infinityを渡すと0を返す', () => {
        expect(roundTime(Infinity)).toBe(0);
      });

      it('負のprecisionはデフォルトの2を使う', () => {
        expect(roundTime(1.234, -1)).toBe(1.23);
      });

      it('NaNのprecisionはデフォルトの2を使う', () => {
        expect(roundTime(1.234, NaN)).toBe(1.23);
      });
    });
  });

  describe('clampTime', () => {
    describe('正常系', () => {
      it('範囲内の値はそのまま返す', () => {
        expect(clampTime(5, 0, 10)).toBe(5);
      });

      it('最小値未満の値は最小値を返す', () => {
        expect(clampTime(-5, 0, 10)).toBe(0);
      });

      it('最大値を超える値は最大値を返す', () => {
        expect(clampTime(15, 0, 10)).toBe(10);
      });

      it('最小値と等しい値はそのまま返す', () => {
        expect(clampTime(0, 0, 10)).toBe(0);
      });

      it('最大値と等しい値はそのまま返す', () => {
        expect(clampTime(10, 0, 10)).toBe(10);
      });
    });

    describe('エッジケース', () => {
      it('min > maxの場合は値を入れ替えて処理する', () => {
        expect(clampTime(5, 10, 0)).toBe(5);
        expect(clampTime(-5, 10, 0)).toBe(0);
        expect(clampTime(15, 10, 0)).toBe(10);
      });

      it('NaNの時間値はminを返す', () => {
        expect(clampTime(NaN, 0, 10)).toBe(0);
      });

      it('Infinityの時間値はminを返す（非有限値）', () => {
        expect(clampTime(Infinity, 0, 10)).toBe(0);
      });

      it('minがNaNの場合は元の値を返す', () => {
        expect(clampTime(5, NaN, 10)).toBe(5);
      });

      it('maxがNaNの場合は元の値を返す', () => {
        expect(clampTime(5, 0, NaN)).toBe(5);
      });
    });
  });
});
