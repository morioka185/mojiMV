/**
 * ファイル処理ユーティリティ
 * ファイルの読み込み、タイプ判定、ダウンロードなどを提供します
 */

/** サポートする音声ファイル拡張子 */
const AUDIO_EXTENSIONS = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac', '.webm'];

/** サポートする歌詞ファイル拡張子 */
const LYRICS_EXTENSIONS = ['.lrc', '.txt', '.srt'];

/**
 * ファイル拡張子を取得
 * @param filename - ファイル名またはパス
 * @returns 拡張子（小文字、ドット付き）、または拡張子がない場合は空文字列
 * @example getFileExtension("song.mp3") -> ".mp3"
 */
export function getFileExtension(filename: string): string {
  if (!filename || typeof filename !== 'string') {
    return '';
  }

  const trimmed = filename.trim();
  if (trimmed === '') {
    return '';
  }

  // パスからファイル名部分を取得
  const basename = trimmed.split(/[/\\]/).pop() || '';

  // 最後のドットの位置を探す
  const lastDotIndex = basename.lastIndexOf('.');

  // ドットがない、または先頭のドット（隠しファイル）の場合
  if (lastDotIndex <= 0) {
    return '';
  }

  return basename.slice(lastDotIndex).toLowerCase();
}

/**
 * ファイルが音声ファイルかどうかを判定
 * @param filename - ファイル名またはパス
 * @returns 音声ファイルの場合true
 * @example isAudioFile("song.mp3") -> true
 */
export function isAudioFile(filename: string): boolean {
  const ext = getFileExtension(filename);
  return AUDIO_EXTENSIONS.includes(ext);
}

/**
 * ファイルが歌詞ファイルかどうかを判定
 * @param filename - ファイル名またはパス
 * @returns 歌詞ファイルの場合true
 * @example isLyricsFile("lyrics.lrc") -> true
 */
export function isLyricsFile(filename: string): boolean {
  const ext = getFileExtension(filename);
  return LYRICS_EXTENSIONS.includes(ext);
}

/**
 * ファイルをDataURLとして読み込む
 * @param file - 読み込むFileオブジェクト
 * @returns DataURL文字列を返すPromise
 * @throws Error 読み込みに失敗した場合
 * @example
 * const dataUrl = await readFileAsDataURL(audioFile);
 */
export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!(file instanceof File)) {
      reject(new Error('Invalid input: expected a File object'));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file as DataURL'));
      }
    };

    reader.onerror = () => {
      reject(new Error(`Failed to read file: ${reader.error?.message || 'Unknown error'}`));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * ファイルをテキストとして読み込む
 * @param file - 読み込むFileオブジェクト
 * @returns テキスト内容を返すPromise
 * @throws Error 読み込みに失敗した場合
 * @example
 * const text = await readFileAsText(lyricsFile);
 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!(file instanceof File)) {
      reject(new Error('Invalid input: expected a File object'));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file as text'));
      }
    };

    reader.onerror = () => {
      reject(new Error(`Failed to read file: ${reader.error?.message || 'Unknown error'}`));
    };

    reader.readAsText(file);
  });
}

/**
 * BlobをダウンロードするURLを生成
 * @param blob - Blobオブジェクト
 * @param _filename - ファイル名（将来の拡張用、現在は使用しない）
 * @returns オブジェクトURL
 * @example
 * const url = createDownloadUrl(videoBlob, "output.mp4");
 */
export function createDownloadUrl(blob: Blob, _filename: string): string {
  if (!(blob instanceof Blob)) {
    throw new Error('Invalid input: expected a Blob object');
  }

  return URL.createObjectURL(blob);
}

/**
 * ダウンロードを実行
 * @param blob - ダウンロードするBlobオブジェクト
 * @param filename - 保存するファイル名
 * @example
 * downloadBlob(videoBlob, "my-video.mp4");
 */
export function downloadBlob(blob: Blob, filename: string): void {
  if (!(blob instanceof Blob)) {
    throw new Error('Invalid input: expected a Blob object');
  }

  if (!filename || typeof filename !== 'string') {
    throw new Error('Invalid filename: expected a non-empty string');
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';

  document.body.appendChild(anchor);
  anchor.click();

  // クリーンアップ
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
