import type {
  LyricsFileType,
  LyricsImportResult,
  LyricsLine,
} from '../types';

/**
 * Internal metadata type for LRC parsing (extends the exported metadata type)
 */
interface LyricsMetadata {
  title?: string;
  artist?: string;
  album?: string;
  offset?: number;
  [key: string]: string | number | undefined;
}

// =============================================================================
// Type Detection
// =============================================================================

/**
 * Detect the lyrics file type from content
 * @param content - The file content to analyze
 * @returns The detected file type
 */
export function detectLyricsType(content: string): LyricsFileType {
  const trimmedContent = content.trim();

  // Check for SRT format: numbered lines followed by timestamp with -->
  const srtPattern = /^\d+\s*\n\d{2}:\d{2}:\d{2}[,.:]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.:]\d{3}/m;
  if (srtPattern.test(trimmedContent)) {
    return 'srt';
  }

  // Check for LRC format: [mm:ss.xx] or [mm:ss:xx] timestamps
  const lrcTimestampPattern = /\[\d{2}:\d{2}[.:]\d{2,3}\]/;
  if (lrcTimestampPattern.test(trimmedContent)) {
    return 'lrc';
  }

  // Check for LRC metadata tags (even without timestamps)
  const lrcMetadataPattern = /\[(ti|ar|al|au|length|by|offset|re|ve):/i;
  if (lrcMetadataPattern.test(trimmedContent)) {
    return 'lrc';
  }

  // Default to plain text
  return 'txt';
}

// =============================================================================
// Plain Text Parser
// =============================================================================

/**
 * Parse plain text lyrics
 * @param content - The plain text content
 * @returns Parsed lyrics result
 */
export function parsePlainText(content: string): LyricsImportResult {
  const lines: LyricsLine[] = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((text) => ({
      text,
      startTime: undefined,
      endTime: undefined,
    }));

  return {
    type: 'txt',
    lines,
    hasTimestamps: false,
  };
}

// =============================================================================
// LRC Parser
// =============================================================================

/**
 * Parse LRC timestamp to seconds
 * @param timestamp - Timestamp string in [mm:ss.xx] or [mm:ss:xx] format
 * @returns Time in seconds, or null if invalid
 */
function parseLRCTimestamp(timestamp: string): number | null {
  // Match [mm:ss.xx] or [mm:ss:xx] format (xx can be 2 or 3 digits)
  const match = timestamp.match(/\[(\d{2}):(\d{2})[.:](\d{2,3})\]/);
  if (!match) {
    return null;
  }

  const minutes = parseInt(match[1], 10);
  const seconds = parseInt(match[2], 10);
  let milliseconds = parseInt(match[3], 10);

  // If milliseconds is 2 digits, multiply by 10 to get proper ms
  if (match[3].length === 2) {
    milliseconds *= 10;
  }

  return minutes * 60 + seconds + milliseconds / 1000;
}

/**
 * Extract metadata from LRC tag
 * @param line - Line containing potential metadata
 * @returns Metadata key-value pair or null
 */
function extractLRCMetadata(
  line: string
): { key: string; value: string } | null {
  // Match metadata tags like [ti:Title], [ar:Artist], etc.
  const match = line.match(/\[([a-zA-Z]+):([^\]]*)\]/);
  if (!match) {
    return null;
  }

  const key = match[1].toLowerCase();
  const value = match[2].trim();

  // Map common metadata keys
  const keyMap: Record<string, string> = {
    ti: 'title',
    ar: 'artist',
    al: 'album',
    au: 'author',
    by: 'author',
    length: 'length',
    offset: 'offset',
    re: 'editor',
    ve: 'version',
  };

  return {
    key: keyMap[key] || key,
    value,
  };
}

/**
 * Parse LRC format lyrics
 * @param content - The LRC file content
 * @returns Parsed lyrics result
 */
export function parseLRC(content: string): LyricsImportResult {
  const lines: LyricsLine[] = [];
  const metadata: LyricsMetadata = {};
  const rawLines = content.split(/\r?\n/);

  for (const rawLine of rawLines) {
    const trimmedLine = rawLine.trim();

    // Skip empty lines
    if (trimmedLine.length === 0) {
      continue;
    }

    // Check for metadata
    const metadataMatch = extractLRCMetadata(trimmedLine);
    if (metadataMatch && !trimmedLine.match(/\[\d{2}:\d{2}/)) {
      if (metadataMatch.key === 'offset') {
        metadata.offset = parseInt(metadataMatch.value, 10);
      } else {
        metadata[metadataMatch.key] = metadataMatch.value;
      }
      continue;
    }

    // Find all timestamps in the line
    const timestampRegex = /\[\d{2}:\d{2}[.:]\d{2,3}\]/g;
    const timestamps: number[] = [];
    let match: RegExpExecArray | null;

    while ((match = timestampRegex.exec(trimmedLine)) !== null) {
      const time = parseLRCTimestamp(match[0]);
      if (time !== null) {
        timestamps.push(time);
      }
    }

    // Extract the text part (everything after the last timestamp)
    const text = trimmedLine.replace(/\[\d{2}:\d{2}[.:]\d{2,3}\]/g, '').trim();

    // Skip lines with no text
    if (text.length === 0) {
      continue;
    }

    // Create a line entry for each timestamp
    for (const startTime of timestamps) {
      lines.push({
        text,
        startTime,
        endTime: undefined,
      });
    }

    // If no timestamps found but has text (rare case), add as no-timestamp line
    if (timestamps.length === 0 && text.length > 0) {
      lines.push({
        text,
        startTime: undefined,
        endTime: undefined,
      });
    }
  }

  // Sort by startTime
  lines.sort((a, b) => {
    if (a.startTime === undefined && b.startTime === undefined) return 0;
    if (a.startTime === undefined) return 1;
    if (b.startTime === undefined) return -1;
    return a.startTime - b.startTime;
  });

  // Apply offset if specified
  if (metadata.offset && typeof metadata.offset === 'number') {
    const offsetSeconds = metadata.offset / 1000;
    for (const line of lines) {
      if (line.startTime !== undefined) {
        line.startTime += offsetSeconds;
        if (line.startTime < 0) {
          line.startTime = 0;
        }
      }
    }
  }

  const hasTimestamps = lines.some((line) => line.startTime !== undefined);

  return {
    type: 'lrc',
    lines,
    metadata,
    hasTimestamps,
  };
}

// =============================================================================
// SRT Parser
// =============================================================================

/**
 * Parse SRT timestamp to seconds
 * @param timestamp - Timestamp string in HH:MM:SS,mmm format
 * @returns Time in seconds, or null if invalid
 */
function parseSRTTimestamp(timestamp: string): number | null {
  // Match HH:MM:SS,mmm or HH:MM:SS.mmm format
  const match = timestamp.trim().match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/);
  if (!match) {
    return null;
  }

  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const seconds = parseInt(match[3], 10);
  const milliseconds = parseInt(match[4], 10);

  return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
}

/**
 * Parse SRT format subtitles
 * @param content - The SRT file content
 * @returns Parsed lyrics result
 */
export function parseSRT(content: string): LyricsImportResult {
  const lines: LyricsLine[] = [];
  const blocks = content.split(/\n\s*\n/);

  for (const block of blocks) {
    const blockLines = block.trim().split(/\r?\n/);

    if (blockLines.length < 2) {
      continue;
    }

    // Find the timestamp line (should be second line, but be flexible)
    let timestampLineIndex = -1;
    for (let i = 0; i < blockLines.length; i++) {
      if (blockLines[i].includes('-->')) {
        timestampLineIndex = i;
        break;
      }
    }

    if (timestampLineIndex === -1) {
      continue;
    }

    const timestampLine = blockLines[timestampLineIndex];
    const timestampParts = timestampLine.split('-->');

    if (timestampParts.length !== 2) {
      continue;
    }

    const startTime = parseSRTTimestamp(timestampParts[0]);
    const endTime = parseSRTTimestamp(timestampParts[1]);

    if (startTime === null || endTime === null) {
      continue;
    }

    // Collect text lines (everything after timestamp line)
    const textLines = blockLines
      .slice(timestampLineIndex + 1)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (textLines.length === 0) {
      continue;
    }

    // Join multiple lines with space or newline as appropriate
    const text = textLines.join(' ');

    lines.push({
      text,
      startTime,
      endTime,
    });
  }

  // Sort by startTime (should already be sorted, but ensure)
  lines.sort((a, b) => {
    if (a.startTime === undefined && b.startTime === undefined) return 0;
    if (a.startTime === undefined) return 1;
    if (b.startTime === undefined) return -1;
    return a.startTime - b.startTime;
  });

  return {
    type: 'srt',
    lines,
    hasTimestamps: lines.length > 0,
  };
}

// =============================================================================
// Main Parser Function
// =============================================================================

/**
 * Parse lyrics content with automatic format detection
 * @param content - The lyrics file content
 * @param fileType - Optional explicit file type (auto-detected if not provided)
 * @returns Parsed lyrics result
 */
export function parseLyrics(
  content: string,
  fileType?: LyricsFileType
): LyricsImportResult {
  const detectedType = fileType ?? detectLyricsType(content);

  switch (detectedType) {
    case 'lrc':
      return parseLRC(content);
    case 'srt':
      return parseSRT(content);
    case 'txt':
    default:
      return parsePlainText(content);
  }
}
