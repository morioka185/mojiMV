import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  getFileExtension,
  isAudioFile,
  isLyricsFile,
  readFileAsDataURL,
  readFileAsText,
  createDownloadUrl,
  downloadBlob,
} from '../../utils/file';

describe('file utilities', () => {
  describe('getFileExtension', () => {
    describe('正常系', () => {
      it('通常のファイル名から拡張子を取得する', () => {
        expect(getFileExtension('song.mp3')).toBe('.mp3');
      });

      it('パス付きファイル名から拡張子を取得する', () => {
        expect(getFileExtension('/path/to/file.txt')).toBe('.txt');
      });

      it('Windows形式のパスから拡張子を取得する', () => {
        expect(getFileExtension('C:\\Users\\file.mp3')).toBe('.mp3');
      });

      it('大文字の拡張子を小文字で返す', () => {
        expect(getFileExtension('file.MP3')).toBe('.mp3');
      });

      it('複数のドットを含むファイル名から拡張子を取得する', () => {
        expect(getFileExtension('file.name.ext.mp3')).toBe('.mp3');
      });

      it('前後のスペースを無視する', () => {
        expect(getFileExtension('  song.mp3  ')).toBe('.mp3');
      });
    });

    describe('エッジケース', () => {
      it('拡張子がないファイル名は空文字を返す', () => {
        expect(getFileExtension('filename')).toBe('');
      });

      it('ドットで始まる隠しファイルは空文字を返す', () => {
        expect(getFileExtension('.gitignore')).toBe('');
      });

      it('空文字列は空文字を返す', () => {
        expect(getFileExtension('')).toBe('');
      });

      it('nullは空文字を返す', () => {
        expect(getFileExtension(null as unknown as string)).toBe('');
      });

      it('undefinedは空文字を返す', () => {
        expect(getFileExtension(undefined as unknown as string)).toBe('');
      });

      it('スペースのみは空文字を返す', () => {
        expect(getFileExtension('   ')).toBe('');
      });

      it('ドットのみのファイル名は空文字を返す', () => {
        expect(getFileExtension('.')).toBe('');
      });
    });
  });

  describe('isAudioFile', () => {
    describe('正常系', () => {
      it('.mp3ファイルはtrue', () => {
        expect(isAudioFile('song.mp3')).toBe(true);
      });

      it('.wavファイルはtrue', () => {
        expect(isAudioFile('audio.wav')).toBe(true);
      });

      it('.oggファイルはtrue', () => {
        expect(isAudioFile('music.ogg')).toBe(true);
      });

      it('.m4aファイルはtrue', () => {
        expect(isAudioFile('track.m4a')).toBe(true);
      });

      it('.aacファイルはtrue', () => {
        expect(isAudioFile('sound.aac')).toBe(true);
      });

      it('.flacファイルはtrue', () => {
        expect(isAudioFile('lossless.flac')).toBe(true);
      });

      it('.webmファイルはtrue', () => {
        expect(isAudioFile('audio.webm')).toBe(true);
      });

      it('大文字の拡張子でもtrue', () => {
        expect(isAudioFile('SONG.MP3')).toBe(true);
      });
    });

    describe('エッジケース', () => {
      it('テキストファイルはfalse', () => {
        expect(isAudioFile('document.txt')).toBe(false);
      });

      it('画像ファイルはfalse', () => {
        expect(isAudioFile('image.png')).toBe(false);
      });

      it('動画ファイルはfalse', () => {
        expect(isAudioFile('video.mp4')).toBe(false);
      });

      it('拡張子なしはfalse', () => {
        expect(isAudioFile('noextension')).toBe(false);
      });

      it('空文字列はfalse', () => {
        expect(isAudioFile('')).toBe(false);
      });
    });
  });

  describe('isLyricsFile', () => {
    describe('正常系', () => {
      it('.lrcファイルはtrue', () => {
        expect(isLyricsFile('lyrics.lrc')).toBe(true);
      });

      it('.txtファイルはtrue', () => {
        expect(isLyricsFile('lyrics.txt')).toBe(true);
      });

      it('.srtファイルはtrue', () => {
        expect(isLyricsFile('subtitles.srt')).toBe(true);
      });

      it('大文字の拡張子でもtrue', () => {
        expect(isLyricsFile('LYRICS.LRC')).toBe(true);
      });
    });

    describe('エッジケース', () => {
      it('音声ファイルはfalse', () => {
        expect(isLyricsFile('song.mp3')).toBe(false);
      });

      it('画像ファイルはfalse', () => {
        expect(isLyricsFile('image.png')).toBe(false);
      });

      it('拡張子なしはfalse', () => {
        expect(isLyricsFile('noextension')).toBe(false);
      });

      it('空文字列はfalse', () => {
        expect(isLyricsFile('')).toBe(false);
      });
    });
  });

  describe('readFileAsDataURL', () => {
    describe('正常系', () => {
      it('Fileをdata URLとして読み込む', async () => {
        const content = 'Hello, World!';
        const file = new File([content], 'test.txt', { type: 'text/plain' });

        const result = await readFileAsDataURL(file);

        expect(result).toMatch(/^data:text\/plain;base64,/);
      });
    });

    describe('エラーケース', () => {
      it('File以外の入力でエラーを投げる', async () => {
        await expect(readFileAsDataURL('not a file' as unknown as File)).rejects.toThrow(
          'Invalid input: expected a File object'
        );
      });

      it('nullでエラーを投げる', async () => {
        await expect(readFileAsDataURL(null as unknown as File)).rejects.toThrow(
          'Invalid input: expected a File object'
        );
      });
    });
  });

  describe('readFileAsText', () => {
    describe('正常系', () => {
      it('Fileをテキストとして読み込む', async () => {
        const content = 'Hello, World!';
        const file = new File([content], 'test.txt', { type: 'text/plain' });

        const result = await readFileAsText(file);

        expect(result).toBe(content);
      });

      it('UTF-8のテキストを正しく読み込む', async () => {
        const content = 'こんにちは、世界！';
        const file = new File([content], 'japanese.txt', { type: 'text/plain' });

        const result = await readFileAsText(file);

        expect(result).toBe(content);
      });
    });

    describe('エラーケース', () => {
      it('File以外の入力でエラーを投げる', async () => {
        await expect(readFileAsText('not a file' as unknown as File)).rejects.toThrow(
          'Invalid input: expected a File object'
        );
      });

      it('nullでエラーを投げる', async () => {
        await expect(readFileAsText(null as unknown as File)).rejects.toThrow(
          'Invalid input: expected a File object'
        );
      });
    });
  });

  describe('createDownloadUrl', () => {
    let createObjectURLSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test-url');
    });

    afterEach(() => {
      createObjectURLSpy.mockRestore();
    });

    describe('正常系', () => {
      it('BlobからURLを生成する', () => {
        const blob = new Blob(['test'], { type: 'text/plain' });

        const result = createDownloadUrl(blob, 'test.txt');

        expect(result).toBe('blob:test-url');
        expect(createObjectURLSpy).toHaveBeenCalledWith(blob);
      });
    });

    describe('エラーケース', () => {
      it('Blob以外の入力でエラーを投げる', () => {
        expect(() => createDownloadUrl('not a blob' as unknown as Blob, 'test.txt')).toThrow(
          'Invalid input: expected a Blob object'
        );
      });

      it('nullでエラーを投げる', () => {
        expect(() => createDownloadUrl(null as unknown as Blob, 'test.txt')).toThrow(
          'Invalid input: expected a Blob object'
        );
      });
    });
  });

  describe('downloadBlob', () => {
    let createObjectURLSpy: ReturnType<typeof vi.spyOn>;
    let revokeObjectURLSpy: ReturnType<typeof vi.spyOn>;
    let appendChildSpy: ReturnType<typeof vi.spyOn>;
    let removeChildSpy: ReturnType<typeof vi.spyOn>;
    let clickSpy: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test-url');
      revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
      appendChildSpy = vi.spyOn(document.body, 'appendChild').mockImplementation((node) => node);
      removeChildSpy = vi.spyOn(document.body, 'removeChild').mockImplementation((node) => node);
      clickSpy = vi.fn();

      vi.spyOn(document, 'createElement').mockImplementation(
        () =>
          ({
            href: '',
            download: '',
            style: { display: '' },
            click: clickSpy,
          }) as unknown as HTMLAnchorElement
      );
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    describe('正常系', () => {
      it('Blobをダウンロードする', () => {
        const blob = new Blob(['test'], { type: 'text/plain' });

        downloadBlob(blob, 'test.txt');

        expect(createObjectURLSpy).toHaveBeenCalledWith(blob);
        expect(appendChildSpy).toHaveBeenCalled();
        expect(clickSpy).toHaveBeenCalled();
        expect(removeChildSpy).toHaveBeenCalled();
        expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:test-url');
      });
    });

    describe('エラーケース', () => {
      it('Blob以外の入力でエラーを投げる', () => {
        expect(() => downloadBlob('not a blob' as unknown as Blob, 'test.txt')).toThrow(
          'Invalid input: expected a Blob object'
        );
      });

      it('空のファイル名でエラーを投げる', () => {
        const blob = new Blob(['test'], { type: 'text/plain' });

        expect(() => downloadBlob(blob, '')).toThrow(
          'Invalid filename: expected a non-empty string'
        );
      });

      it('nullのファイル名でエラーを投げる', () => {
        const blob = new Blob(['test'], { type: 'text/plain' });

        expect(() => downloadBlob(blob, null as unknown as string)).toThrow(
          'Invalid filename: expected a non-empty string'
        );
      });
    });
  });
});
