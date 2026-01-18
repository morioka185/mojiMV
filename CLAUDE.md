# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

mojiMV (モジPV) is a web-based text animation video creation tool for lyric videos. Users can load audio files, import lyrics, configure text animations synchronized to music, and export as MP4. Target users are Japanese music creators (Vocaloid producers, lyric video creators).

## Commands

```bash
npm run dev          # Start dev server (Vite HMR)
npm run build        # TypeScript compile + production build
npm run test         # Run tests in watch mode
npm run test:run     # Run tests once
npm run test:coverage # Generate coverage report
npm run typecheck    # TypeScript type checking only
npm run lint         # ESLint check
npm run lint:fix     # ESLint auto-fix
npm run format       # Prettier format
npm run check        # Full quality check (typecheck + lint + test:run)
```

## Architecture

### Technology Stack
- **React 19 + TypeScript** with strict mode
- **Vite 7** for build tooling
- **Zustand** for state management
- **Tailwind CSS** for styling
- **FFmpeg.wasm** for in-browser MP4 encoding
- **Web Audio API** for audio processing and waveform analysis
- **Canvas API** for animation rendering
- **Vitest + Testing Library** for testing

### Core Directories

- `src/animations/` - Animation engine, easing functions, and templates
- `src/stores/` - Zustand stores (projectStore, timelineStore, uiStore)
- `src/hooks/` - Custom hooks for audio, export, canvas rendering, playback
- `src/components/` - React components organized by feature
- `src/types/index.ts` - Comprehensive type definitions
- `src/utils/` - Utilities for lyrics parsing, time conversion, file handling

### Data Flow

1. User inputs (audio, text, animations) → Zustand stores
2. Stores → React components (re-render on state changes)
3. Animation engine calculates transform/opacity per frame
4. Canvas renders text with effects
5. FFmpeg.wasm encodes frames to MP4

### Key Systems

**Animation System**: 16+ animation types (typewriter, fade-in, bounce-in, wave, shake, etc.) with 15+ easing functions. Animations have enter/exit/during phases. See `src/animations/templates.ts` for implementations and `src/animations/easing.ts` for easing functions.

**Lyrics Import**: Supports .txt (plain), .lrc (timed), .srt (subtitles) formats. Parser auto-detects format and extracts timestamps. See `src/utils/lyricsParser.ts`.

**Export Pipeline**: Uses FFmpeg.wasm for browser-based MP4 encoding with configurable resolution and framerate. Orchestrated by `src/hooks/useExport.ts`.

## Design Documentation

- `docs/DESIGN.md` - Full architecture, type definitions, animation templates, UI/UX specs
- `docs/IMPLEMENTATION_PLAN.md` - Development phases and roadmap

## TypeScript Configuration

Strict mode is enabled with `noUnusedLocals` and `noUnusedParameters`. All types must be explicit (no implicit any). Factory functions for creating default objects are in `src/types/index.ts`.

## Browser Considerations

- FFmpeg.wasm may have limited Safari support
- Web Audio API requires user interaction to start playback
- Large video exports may exceed browser memory limits
