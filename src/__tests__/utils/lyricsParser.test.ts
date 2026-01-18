import { describe, it, expect } from 'vitest';
import {
  detectLyricsType,
  parseLyrics,
  parsePlainText,
  parseLRC,
  parseSRT,
} from '../../utils/lyricsParser';
import {
  lyricsToElements,
  distributeEvenly,
} from '../../utils/lyricsToElements';
import type { LyricsImportOptions } from '../../types';

// =============================================================================
// Format Detection Tests
// =============================================================================

describe('detectLyricsType', () => {
  it('should detect plain text format', () => {
    const content = `夜空に浮かぶ星を見上げて
君のことを思い出す
あの日の約束覚えてる？`;

    expect(detectLyricsType(content)).toBe('txt');
  });

  it('should detect LRC format by timestamps', () => {
    const content = `[00:12.34]夜空に浮かぶ星を見上げて
[00:18.56]君のことを思い出す`;

    expect(detectLyricsType(content)).toBe('lrc');
  });

  it('should detect LRC format by metadata tags', () => {
    const content = `[ti:星空の歌]
[ar:テストアーティスト]
夜空に浮かぶ星を見上げて`;

    expect(detectLyricsType(content)).toBe('lrc');
  });

  it('should detect SRT format', () => {
    const content = `1
00:00:12,340 --> 00:00:18,560
夜空に浮かぶ星を見上げて

2
00:00:18,560 --> 00:00:24,780
君のことを思い出す`;

    expect(detectLyricsType(content)).toBe('srt');
  });

  it('should detect SRT format with dot separator', () => {
    const content = `1
00:00:12.340 --> 00:00:18.560
Test subtitle`;

    expect(detectLyricsType(content)).toBe('srt');
  });

  it('should default to txt for empty content', () => {
    expect(detectLyricsType('')).toBe('txt');
  });

  it('should default to txt for whitespace-only content', () => {
    expect(detectLyricsType('   \n\n   ')).toBe('txt');
  });
});

// =============================================================================
// Plain Text Parser Tests
// =============================================================================

describe('parsePlainText', () => {
  it('should parse lines separated by newlines', () => {
    const content = `夜空に浮かぶ星を見上げて
君のことを思い出す
あの日の約束覚えてる？`;

    const result = parsePlainText(content);

    expect(result.lines).toHaveLength(3);
    expect(result.lines[0].text).toBe('夜空に浮かぶ星を見上げて');
    expect(result.lines[1].text).toBe('君のことを思い出す');
    expect(result.lines[2].text).toBe('あの日の約束覚えてる？');
  });

  it('should skip empty lines', () => {
    const content = `Line 1

Line 2

Line 3`;

    const result = parsePlainText(content);

    expect(result.lines).toHaveLength(3);
    expect(result.lines[0].text).toBe('Line 1');
    expect(result.lines[1].text).toBe('Line 2');
    expect(result.lines[2].text).toBe('Line 3');
  });

  it('should trim whitespace from lines', () => {
    const content = `  Line with spaces
	Line with tabs	`;

    const result = parsePlainText(content);

    expect(result.lines).toHaveLength(2);
    expect(result.lines[0].text).toBe('Line with spaces');
    expect(result.lines[1].text).toBe('Line with tabs');
  });

  it('should handle Windows line endings', () => {
    const content = 'Line 1\r\nLine 2\r\nLine 3';

    const result = parsePlainText(content);

    expect(result.lines).toHaveLength(3);
  });

  it('should set hasTimestamps to false', () => {
    const result = parsePlainText('Some text');

    expect(result.hasTimestamps).toBe(false);
  });

  it('should set fileType to txt', () => {
    const result = parsePlainText('Some text');

    expect(result.type).toBe('txt');
  });

  it('should have empty metadata', () => {
    const result = parsePlainText('Some text');

    expect(result.metadata).toBeUndefined();
  });

  it('should handle empty content', () => {
    const result = parsePlainText('');

    expect(result.lines).toHaveLength(0);
  });

  it('should set all timestamps to undefined', () => {
    const result = parsePlainText('Line 1\nLine 2');

    result.lines.forEach((line) => {
      expect(line.startTime).toBeUndefined();
      expect(line.endTime).toBeUndefined();
    });
  });
});

// =============================================================================
// LRC Parser Tests
// =============================================================================

describe('parseLRC', () => {
  it('should extract metadata', () => {
    const content = `[ti:星空の歌]
[ar:テストアーティスト]
[al:テストアルバム]
[by:作詞者]
[00:12.34]最初の歌詞`;

    const result = parseLRC(content);

    expect(result.metadata.title).toBe('星空の歌');
    expect(result.metadata.artist).toBe('テストアーティスト');
    expect(result.metadata.album).toBe('テストアルバム');
    expect(result.metadata.author).toBe('作詞者');
  });

  it('should parse standard format timestamps', () => {
    const content = `[00:12.34]夜空に浮かぶ星を見上げて
[00:18.56]君のことを思い出す`;

    const result = parseLRC(content);

    expect(result.lines).toHaveLength(2);
    expect(result.lines[0].text).toBe('夜空に浮かぶ星を見上げて');
    expect(result.lines[0].startTime).toBeCloseTo(12.34, 2);
    expect(result.lines[1].text).toBe('君のことを思い出す');
    expect(result.lines[1].startTime).toBeCloseTo(18.56, 2);
  });

  it('should handle milliseconds with 2 digits', () => {
    const content = '[01:23.45]Two digit milliseconds';

    const result = parseLRC(content);

    expect(result.lines[0].startTime).toBeCloseTo(83.45, 2);
  });

  it('should handle milliseconds with 3 digits', () => {
    const content = '[01:23.456]Three digit milliseconds';

    const result = parseLRC(content);

    expect(result.lines[0].startTime).toBeCloseTo(83.456, 3);
  });

  it('should handle colon separator for milliseconds', () => {
    const content = '[00:12:34]Using colon separator';

    const result = parseLRC(content);

    expect(result.lines[0].startTime).toBeCloseTo(12.34, 2);
  });

  it('should handle multiple timestamps on same line', () => {
    const content = '[00:10.00][00:20.00][00:30.00]Repeated line';

    const result = parseLRC(content);

    expect(result.lines).toHaveLength(3);
    expect(result.lines[0].startTime).toBeCloseTo(10.0, 2);
    expect(result.lines[1].startTime).toBeCloseTo(20.0, 2);
    expect(result.lines[2].startTime).toBeCloseTo(30.0, 2);
    result.lines.forEach((line) => {
      expect(line.text).toBe('Repeated line');
    });
  });

  it('should skip empty lines', () => {
    const content = `[00:10.00]Line 1

[00:20.00]Line 2`;

    const result = parseLRC(content);

    expect(result.lines).toHaveLength(2);
  });

  it('should skip lines with only timestamps (no text)', () => {
    const content = `[00:10.00]Line 1
[00:15.00]
[00:20.00]Line 2`;

    const result = parseLRC(content);

    expect(result.lines).toHaveLength(2);
    expect(result.lines[0].text).toBe('Line 1');
    expect(result.lines[1].text).toBe('Line 2');
  });

  it('should sort lines by timestamp', () => {
    const content = `[00:30.00]Third
[00:10.00]First
[00:20.00]Second`;

    const result = parseLRC(content);

    expect(result.lines[0].text).toBe('First');
    expect(result.lines[1].text).toBe('Second');
    expect(result.lines[2].text).toBe('Third');
  });

  it('should apply positive offset', () => {
    const content = `[offset:500]
[00:10.00]Line with offset`;

    const result = parseLRC(content);

    expect(result.lines[0].startTime).toBeCloseTo(10.5, 2);
  });

  it('should apply negative offset without going below zero', () => {
    const content = `[offset:-5000]
[00:03.00]Early line`;

    const result = parseLRC(content);

    expect(result.lines[0].startTime).toBe(0);
  });

  it('should set hasTimestamps to true when timestamps exist', () => {
    const content = '[00:10.00]Line with timestamp';

    const result = parseLRC(content);

    expect(result.hasTimestamps).toBe(true);
  });

  it('should set hasTimestamps to false for metadata-only content', () => {
    const content = `[ti:Title Only]
[ar:Artist Only]`;

    const result = parseLRC(content);

    expect(result.hasTimestamps).toBe(false);
  });

  it('should set fileType to lrc', () => {
    const result = parseLRC('[00:00.00]Test');

    expect(result.type).toBe('lrc');
  });

  it('should handle mixed content with and without timestamps', () => {
    const content = `[ti:Title]
[00:10.00]With timestamp
Plain text line without timestamp`;

    const result = parseLRC(content);

    // Lines without timestamps should be added but with undefined startTime
    const linesWithTimestamp = result.lines.filter((l) => l.startTime !== undefined);
    const linesWithoutTimestamp = result.lines.filter(
      (l) => l.startTime === undefined
    );

    expect(linesWithTimestamp).toHaveLength(1);
    expect(linesWithoutTimestamp).toHaveLength(1);
  });
});

// =============================================================================
// SRT Parser Tests
// =============================================================================

describe('parseSRT', () => {
  it('should parse basic SRT format', () => {
    const content = `1
00:00:12,340 --> 00:00:18,560
夜空に浮かぶ星を見上げて

2
00:00:18,560 --> 00:00:24,780
君のことを思い出す`;

    const result = parseSRT(content);

    expect(result.lines).toHaveLength(2);
    expect(result.lines[0].text).toBe('夜空に浮かぶ星を見上げて');
    expect(result.lines[0].startTime).toBeCloseTo(12.34, 2);
    expect(result.lines[0].endTime).toBeCloseTo(18.56, 2);
    expect(result.lines[1].text).toBe('君のことを思い出す');
    expect(result.lines[1].startTime).toBeCloseTo(18.56, 2);
    expect(result.lines[1].endTime).toBeCloseTo(24.78, 2);
  });

  it('should handle dot separator for milliseconds', () => {
    const content = `1
00:00:10.500 --> 00:00:15.750
Test with dots`;

    const result = parseSRT(content);

    expect(result.lines[0].startTime).toBeCloseTo(10.5, 2);
    expect(result.lines[0].endTime).toBeCloseTo(15.75, 2);
  });

  it('should handle multi-line subtitles', () => {
    const content = `1
00:00:10,000 --> 00:00:15,000
First line of text
Second line of text`;

    const result = parseSRT(content);

    expect(result.lines).toHaveLength(1);
    expect(result.lines[0].text).toBe('First line of text Second line of text');
  });

  it('should skip empty blocks', () => {
    const content = `1
00:00:10,000 --> 00:00:15,000
Valid subtitle

2
00:00:20,000 --> 00:00:25,000


3
00:00:30,000 --> 00:00:35,000
Another valid subtitle`;

    const result = parseSRT(content);

    expect(result.lines).toHaveLength(2);
    expect(result.lines[0].text).toBe('Valid subtitle');
    expect(result.lines[1].text).toBe('Another valid subtitle');
  });

  it('should handle hours in timestamps', () => {
    const content = `1
01:30:00,000 --> 01:30:05,000
After 1.5 hours`;

    const result = parseSRT(content);

    expect(result.lines[0].startTime).toBeCloseTo(5400, 0);
    expect(result.lines[0].endTime).toBeCloseTo(5405, 0);
  });

  it('should skip blocks without valid timestamps', () => {
    const content = `1
Invalid timestamp line
Some text

2
00:00:10,000 --> 00:00:15,000
Valid subtitle`;

    const result = parseSRT(content);

    expect(result.lines).toHaveLength(1);
    expect(result.lines[0].text).toBe('Valid subtitle');
  });

  it('should set hasTimestamps to true', () => {
    const content = `1
00:00:10,000 --> 00:00:15,000
Test`;

    const result = parseSRT(content);

    expect(result.hasTimestamps).toBe(true);
  });

  it('should set fileType to srt', () => {
    const content = `1
00:00:10,000 --> 00:00:15,000
Test`;

    const result = parseSRT(content);

    expect(result.type).toBe('srt');
  });

  it('should have empty metadata', () => {
    const content = `1
00:00:10,000 --> 00:00:15,000
Test`;

    const result = parseSRT(content);

    expect(result.metadata).toBeUndefined();
  });

  it('should handle Windows line endings', () => {
    const content =
      '1\r\n00:00:10,000 --> 00:00:15,000\r\nTest subtitle\r\n\r\n2\r\n00:00:20,000 --> 00:00:25,000\r\nAnother subtitle';

    const result = parseSRT(content);

    expect(result.lines).toHaveLength(2);
  });

  it('should sort lines by start time', () => {
    const content = `2
00:00:20,000 --> 00:00:25,000
Second

1
00:00:10,000 --> 00:00:15,000
First`;

    const result = parseSRT(content);

    expect(result.lines[0].text).toBe('First');
    expect(result.lines[1].text).toBe('Second');
  });

  it('should handle empty content', () => {
    const result = parseSRT('');

    expect(result.lines).toHaveLength(0);
    expect(result.hasTimestamps).toBe(false);
  });
});

// =============================================================================
// Main Parser Function Tests
// =============================================================================

describe('parseLyrics', () => {
  it('should auto-detect and parse TXT format', () => {
    const content = 'Simple text line';

    const result = parseLyrics(content);

    expect(result.type).toBe('txt');
    expect(result.lines).toHaveLength(1);
  });

  it('should auto-detect and parse LRC format', () => {
    const content = '[00:10.00]LRC line';

    const result = parseLyrics(content);

    expect(result.type).toBe('lrc');
    expect(result.hasTimestamps).toBe(true);
  });

  it('should auto-detect and parse SRT format', () => {
    const content = `1
00:00:10,000 --> 00:00:15,000
SRT subtitle`;

    const result = parseLyrics(content);

    expect(result.type).toBe('srt');
    expect(result.hasTimestamps).toBe(true);
  });

  it('should use explicit file type when provided', () => {
    const content = 'Plain text that could be anything';

    const result = parseLyrics(content, 'txt');

    expect(result.type).toBe('txt');
  });

  it('should override auto-detection with explicit type', () => {
    const content = '[00:10.00]Could be LRC';

    const result = parseLyrics(content, 'txt');

    expect(result.type).toBe('txt');
    expect(result.hasTimestamps).toBe(false);
  });
});

// =============================================================================
// Distribute Evenly Tests
// =============================================================================

describe('distributeEvenly', () => {
  it('should distribute lines evenly with gaps', () => {
    const lines = ['Line 1', 'Line 2', 'Line 3'];
    const result = distributeEvenly(lines, 0, 30, 5);

    expect(result).toHaveLength(3);

    // Each line should have 5 second duration
    result.forEach((line) => {
      expect(line.endTime - line.startTime).toBeCloseTo(5, 1);
    });

    // Lines should be distributed within the time range
    expect(result[0].startTime).toBeGreaterThanOrEqual(0);
    expect(result[2].endTime).toBeLessThanOrEqual(30);
  });

  it('should handle single line', () => {
    const lines = ['Only line'];
    const result = distributeEvenly(lines, 0, 10, 5);

    expect(result).toHaveLength(1);
    expect(result[0].endTime - result[0].startTime).toBeCloseTo(5, 1);
  });

  it('should handle empty lines array', () => {
    const result = distributeEvenly([], 0, 10, 5);

    expect(result).toHaveLength(0);
  });

  it('should compress when lines exceed duration', () => {
    const lines = ['Line 1', 'Line 2', 'Line 3', 'Line 4'];
    // 4 lines * 10 seconds = 40 seconds needed, but only 20 available
    const result = distributeEvenly(lines, 0, 20, 10);

    expect(result).toHaveLength(4);
    // All lines should fit within the range
    expect(result[0].startTime).toBeGreaterThanOrEqual(0);
    expect(result[3].endTime).toBeLessThanOrEqual(20);
  });

  it('should respect start and end times', () => {
    const lines = ['Line 1', 'Line 2'];
    const result = distributeEvenly(lines, 10, 30, 5);

    expect(result[0].startTime).toBeGreaterThanOrEqual(10);
    expect(result[1].endTime).toBeLessThanOrEqual(30);
  });

  it('should preserve line text', () => {
    const lines = ['First', 'Second', 'Third'];
    const result = distributeEvenly(lines, 0, 30, 5);

    expect(result[0].text).toBe('First');
    expect(result[1].text).toBe('Second');
    expect(result[2].text).toBe('Third');
  });
});

// =============================================================================
// Lyrics to Elements Tests
// =============================================================================

describe('lyricsToElements', () => {
  const defaultOptions: LyricsImportOptions = {
    defaultLineDuration: 3,
    startTime: 0,
    endTime: 0, // 0 means use audioDuration
    defaultStyle: {},
    defaultEnterAnimation: {},
    defaultExitAnimation: {},
    positionX: 50,
    positionY: 50,
    autoDistribute: false,
  };

  it('should convert lyrics with timestamps to elements', () => {
    const lyrics = parseLRC(`[00:10.00]First line
[00:15.00]Second line
[00:20.00]Third line`);

    const elements = lyricsToElements(lyrics, defaultOptions, 60);

    expect(elements).toHaveLength(3);
    expect(elements[0].text).toBe('First line');
    expect(elements[0].startTime).toBeCloseTo(10, 1);
    expect(elements[0].endTime).toBeCloseTo(15, 1);
    expect(elements[1].startTime).toBeCloseTo(15, 1);
    expect(elements[1].endTime).toBeCloseTo(20, 1);
  });

  it('should use default duration for last line', () => {
    const lyrics = parseLRC(`[00:10.00]Only line`);

    const elements = lyricsToElements(lyrics, defaultOptions, 60);

    expect(elements[0].endTime).toBeCloseTo(13, 1); // 10 + 3 (defaultLineDuration)
  });

  it('should apply position settings', () => {
    const lyrics = parsePlainText('Test line');
    const options = { ...defaultOptions, positionX: 25, positionY: 75 };

    const elements = lyricsToElements(lyrics, options, 60);

    expect(elements[0].position.x).toBe(25);
    expect(elements[0].position.y).toBe(75);
  });

  it('should apply default styles', () => {
    const lyrics = parsePlainText('Test line');
    const options = {
      ...defaultOptions,
      defaultStyle: { fontSize: 72, color: '#ff0000' },
    };

    const elements = lyricsToElements(lyrics, options, 60);

    expect(elements[0].style.fontSize).toBe(72);
    expect(elements[0].style.color).toBe('#ff0000');
    // Should still have other default values
    expect(elements[0].style.fontFamily).toBe('Noto Sans JP');
  });

  it('should apply default animations', () => {
    const lyrics = parsePlainText('Test line');
    const options = {
      ...defaultOptions,
      defaultEnterAnimation: { type: 'slide-in' as const, duration: 0.5 },
      defaultExitAnimation: { type: 'fade-out' as const, duration: 0.2 },
    };

    const elements = lyricsToElements(lyrics, options, 60);

    expect(elements[0].animation.enter.type).toBe('slide-in');
    expect(elements[0].animation.enter.duration).toBe(0.5);
    expect(elements[0].animation.exit?.type).toBe('fade-out');
    expect(elements[0].animation.exit?.duration).toBe(0.2);
  });

  it('should distribute plain text evenly when no timestamps', () => {
    const lyrics = parsePlainText(`Line 1
Line 2
Line 3`);

    const elements = lyricsToElements(lyrics, defaultOptions, 30);

    expect(elements).toHaveLength(3);
    // Lines should be distributed within the audio duration
    expect(elements[0].startTime).toBeGreaterThanOrEqual(0);
    expect(elements[2].endTime).toBeLessThanOrEqual(30);
  });

  it('should force auto-distribute when option is enabled', () => {
    const lyrics = parseLRC(`[00:10.00]Line 1
[00:20.00]Line 2`);
    const options = { ...defaultOptions, autoDistribute: true };

    const elements = lyricsToElements(lyrics, options, 60);

    // Should ignore timestamps and distribute evenly
    expect(elements).toHaveLength(2);
    // Start times should not match original timestamps
    expect(elements[0].startTime).not.toBeCloseTo(10, 1);
  });

  it('should use SRT end times', () => {
    const lyrics = parseSRT(`1
00:00:10,000 --> 00:00:15,000
First subtitle

2
00:00:20,000 --> 00:00:25,000
Second subtitle`);

    const elements = lyricsToElements(lyrics, defaultOptions, 60);

    expect(elements[0].startTime).toBeCloseTo(10, 1);
    expect(elements[0].endTime).toBeCloseTo(15, 1);
    expect(elements[1].startTime).toBeCloseTo(20, 1);
    expect(elements[1].endTime).toBeCloseTo(25, 1);
  });

  it('should generate unique IDs for each element', () => {
    const lyrics = parsePlainText(`Line 1
Line 2
Line 3`);

    const elements = lyricsToElements(lyrics, defaultOptions, 30);

    const ids = elements.map((e) => e.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(3);
  });

  it('should create elements with proper structure', () => {
    const lyrics = parsePlainText(`Line 1
Line 2
Line 3`);

    const elements = lyricsToElements(lyrics, defaultOptions, 30);

    // Each element should have the correct structure
    expect(elements).toHaveLength(3);
    expect(elements[0]).toHaveProperty('id');
    expect(elements[0]).toHaveProperty('position');
    expect(elements[0]).toHaveProperty('animation');
  });

  it('should respect endTime option', () => {
    const lyrics = parsePlainText(`Line 1
Line 2`);
    const options = { ...defaultOptions, startTime: 10, endTime: 20 };

    const elements = lyricsToElements(lyrics, options, 60);

    expect(elements[0].startTime).toBeGreaterThanOrEqual(10);
    expect(elements[1].endTime).toBeLessThanOrEqual(20);
  });

  it('should handle empty lyrics', () => {
    const lyrics = parsePlainText('');

    const elements = lyricsToElements(lyrics, defaultOptions, 60);

    expect(elements).toHaveLength(0);
  });

  it('should not exceed audio duration', () => {
    const lyrics = parseLRC(`[00:50.00]Near end
[00:55.00]Very end`);

    const elements = lyricsToElements(lyrics, defaultOptions, 60);

    expect(elements[1].endTime).toBeLessThanOrEqual(60);
  });
});
