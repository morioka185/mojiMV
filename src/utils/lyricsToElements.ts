import { v4 as uuidv4 } from 'uuid';
import type {
  TextElement,
  TextStyle,
  AnimationEffect,
  AnimationConfig,
  LyricsImportResult,
  LyricsImportOptions,
  EasingType,
  Position,
} from '../types';

// =============================================================================
// Default Values
// =============================================================================

const DEFAULT_TEXT_STYLE: TextStyle = {
  fontFamily: 'Noto Sans JP',
  fontSize: 48,
  fontWeight: 700,
  color: '#ffffff',
  strokeColor: '#000000',
  strokeWidth: 2,
  shadowColor: 'rgba(0, 0, 0, 0.5)',
  shadowBlur: 4,
  shadowOffsetX: 2,
  shadowOffsetY: 2,
  letterSpacing: 0,
  lineHeight: 1.5,
  textAlign: 'center',
};

const DEFAULT_ENTER_ANIMATION: AnimationEffect = {
  type: 'fade-in',
  duration: 0.3,
  delay: 0,
  easing: 'easeOutCubic' as EasingType,
  params: {},
};

const DEFAULT_EXIT_ANIMATION: AnimationEffect = {
  type: 'fade-out',
  duration: 0.3,
  delay: 0,
  easing: 'easeInCubic' as EasingType,
  params: {},
};

// =============================================================================
// Helper Types
// =============================================================================

interface DistributedLine {
  text: string;
  startTime: number;
  endTime: number;
}

// =============================================================================
// Helper Functions
// =============================================================================

/**
 * Merge partial style with defaults
 */
function mergeStyle(
  defaultStyle: TextStyle,
  partialStyle?: Partial<TextStyle>
): TextStyle {
  if (!partialStyle) {
    return { ...defaultStyle };
  }
  return { ...defaultStyle, ...partialStyle };
}

/**
 * Merge partial animation effect with defaults
 */
function mergeAnimationEffect(
  defaultAnimation: AnimationEffect,
  partialAnimation?: Partial<AnimationEffect>
): AnimationEffect {
  if (!partialAnimation) {
    return { ...defaultAnimation };
  }
  return { ...defaultAnimation, ...partialAnimation };
}

// =============================================================================
// Distribute Evenly Function
// =============================================================================

/**
 * Distribute lines evenly across a time range
 * @param lines - Array of text strings to distribute
 * @param startTime - Start time in seconds
 * @param endTime - End time in seconds
 * @param lineDuration - Duration for each line in seconds
 * @returns Array of distributed lines with timing information
 */
export function distributeEvenly(
  lines: string[],
  startTime: number,
  endTime: number,
  lineDuration: number
): DistributedLine[] {
  if (lines.length === 0) {
    return [];
  }

  const totalDuration = endTime - startTime;
  const totalLineDuration = lines.length * lineDuration;

  // If total line duration exceeds available time, adjust
  let effectiveLineDuration = lineDuration;
  let gap = 0;

  if (totalLineDuration > totalDuration) {
    // Lines won't fit with gaps, distribute evenly without gaps
    effectiveLineDuration = totalDuration / lines.length;
  } else {
    // Calculate gap between lines
    const remainingTime = totalDuration - totalLineDuration;
    // Distribute gaps evenly (n lines create n-1 gaps, but we also want padding at start/end)
    gap = lines.length > 1 ? remainingTime / (lines.length + 1) : remainingTime / 2;
  }

  const result: DistributedLine[] = [];
  let currentTime = startTime + gap;

  for (const text of lines) {
    result.push({
      text,
      startTime: currentTime,
      endTime: currentTime + effectiveLineDuration,
    });
    currentTime += effectiveLineDuration + gap;
  }

  return result;
}

// =============================================================================
// Main Conversion Function
// =============================================================================

/**
 * Convert parsed lyrics to TextElement array
 * @param lyrics - Parsed lyrics result
 * @param options - Import options
 * @param audioDuration - Total audio duration in seconds
 * @returns Array of TextElement objects
 */
export function lyricsToElements(
  lyrics: LyricsImportResult,
  options: LyricsImportOptions,
  audioDuration: number
): TextElement[] {
  const {
    defaultLineDuration = 3,
    startTime = 0,
    endTime = 0,
    defaultStyle,
    defaultEnterAnimation,
    defaultExitAnimation,
    positionX = 50,
    positionY = 50,
    autoDistribute,
  } = options;

  const mergedStyle = mergeStyle(DEFAULT_TEXT_STYLE, defaultStyle);
  const mergedEnterAnimation = mergeAnimationEffect(
    DEFAULT_ENTER_ANIMATION,
    defaultEnterAnimation as Partial<AnimationEffect> | undefined
  );
  const mergedExitAnimation = mergeAnimationEffect(
    DEFAULT_EXIT_ANIMATION,
    defaultExitAnimation as Partial<AnimationEffect> | undefined
  );

  // Determine effective end time
  const effectiveEndTime = endTime > 0 ? Math.min(endTime, audioDuration) : audioDuration;
  const effectiveStartTime = Math.max(0, startTime);

  // If no timestamps or auto-distribute is enabled, distribute evenly
  if (!lyrics.hasTimestamps || autoDistribute) {
    const lineTexts = lyrics.lines.map((line) => line.text);
    const distributedLines = distributeEvenly(
      lineTexts,
      effectiveStartTime,
      effectiveEndTime,
      defaultLineDuration
    );

    return distributedLines.map((line, index) =>
      createTextElement(
        line.text,
        line.startTime,
        line.endTime,
        positionX,
        positionY,
        mergedStyle,
        mergedEnterAnimation,
        mergedExitAnimation,
        index
      )
    );
  }

  // Process lines with timestamps
  const elements: TextElement[] = [];
  const linesWithTime = lyrics.lines.filter((line) => line.startTime !== undefined);

  for (let i = 0; i < linesWithTime.length; i++) {
    const line = linesWithTime[i];
    const lineStartTime = line.startTime as number;

    // Determine end time
    let lineEndTime: number;

    if (line.endTime !== undefined) {
      // Use provided end time (e.g., from SRT)
      lineEndTime = line.endTime;
    } else if (i < linesWithTime.length - 1) {
      // Use next line's start time
      const nextStartTime = linesWithTime[i + 1].startTime as number;
      lineEndTime = nextStartTime;
    } else {
      // Last line: use default duration or extend to audio end
      lineEndTime = Math.min(
        lineStartTime + defaultLineDuration,
        effectiveEndTime
      );
    }

    elements.push(
      createTextElement(
        line.text,
        lineStartTime,
        lineEndTime,
        positionX,
        positionY,
        mergedStyle,
        mergedEnterAnimation,
        mergedExitAnimation,
        i
      )
    );
  }

  return elements;
}

/**
 * Create a single TextElement
 */
function createTextElement(
  text: string,
  startTime: number,
  endTime: number,
  x: number,
  y: number,
  style: TextStyle,
  enterAnimation: AnimationEffect,
  exitAnimation: AnimationEffect,
  _layer: number
): TextElement {
  const position: Position = {
    x,
    y,
    anchorX: 0.5,
    anchorY: 0.5,
    rotation: 0,
    scale: 1,
  };

  const animation: AnimationConfig = {
    enter: { ...enterAnimation },
    exit: { ...exitAnimation },
  };

  return {
    id: uuidv4(),
    text,
    startTime,
    endTime,
    track: 0,
    style: { ...style },
    position,
    animation,
  };
}
