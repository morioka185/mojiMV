/**
 * Header コンポーネントのテスト
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Header } from '../../../components/Layout/Header';
import { useUIStore } from '../../../stores/uiStore';
import { useTimelineStore } from '../../../stores/timelineStore';
import { useProjectStore } from '../../../stores/projectStore';

describe('Header', () => {
  beforeEach(() => {
    // 各テスト前にストアをリセット
    useUIStore.getState().reset();
    useTimelineStore.getState().reset();
    useProjectStore.getState().clearProject();
  });

  describe('レンダリング', () => {
    it('ロゴをレンダリングする', () => {
      render(<Header />);
      expect(screen.getByText('mojiPV')).toBeInTheDocument();
    });

    it('ファイルメニューボタンをレンダリングする', () => {
      render(<Header />);
      expect(screen.getByText('開く')).toBeInTheDocument();
      expect(screen.getByText('保存')).toBeInTheDocument();
      expect(screen.getByText('歌詞読込')).toBeInTheDocument();
    });

    it('再生コントロールボタンをレンダリングする', () => {
      render(<Header />);
      expect(screen.getByLabelText('停止')).toBeInTheDocument();
      expect(screen.getByLabelText('再生')).toBeInTheDocument();
    });

    it('出力ボタンをレンダリングする', () => {
      render(<Header />);
      expect(screen.getByText('出力')).toBeInTheDocument();
    });

    it('時間表示をレンダリングする', () => {
      render(<Header />);
      // デフォルトは00:00.00 / 00:00.00
      expect(screen.getByText(/00:00\.00/)).toBeInTheDocument();
    });
  });

  describe('再生コントロール', () => {
    it('再生中でない場合、再生ボタンが表示される', () => {
      useTimelineStore.setState({ isPlaying: false });
      render(<Header />);
      expect(screen.getByLabelText('再生')).toBeInTheDocument();
    });

    it('再生中の場合、一時停止ボタンが表示される', () => {
      useTimelineStore.setState({ isPlaying: true });
      render(<Header />);
      expect(screen.getByLabelText('一時停止')).toBeInTheDocument();
    });

    it('再生ボタンクリックでtogglePlayPauseが呼ばれる', () => {
      const togglePlayPauseSpy = vi.spyOn(useTimelineStore.getState(), 'togglePlayPause');
      render(<Header />);

      fireEvent.click(screen.getByLabelText('再生'));
      expect(togglePlayPauseSpy).toHaveBeenCalled();
    });

    it('停止ボタンクリックでstopが呼ばれる', () => {
      const stopSpy = vi.spyOn(useTimelineStore.getState(), 'stop');
      render(<Header />);

      fireEvent.click(screen.getByLabelText('停止'));
      expect(stopSpy).toHaveBeenCalled();
    });
  });

  describe('モーダル操作', () => {
    it('開くボタンクリックでproject-loadモーダルが開く', () => {
      render(<Header />);

      fireEvent.click(screen.getByText('開く'));
      expect(useUIStore.getState().activeModal).toBe('project-load');
    });

    it('保存ボタンクリックでproject-saveモーダルが開く', () => {
      render(<Header />);

      fireEvent.click(screen.getByText('保存'));
      expect(useUIStore.getState().activeModal).toBe('project-save');
    });

    it('歌詞読込ボタンクリックでlyrics-importモーダルが開く', () => {
      render(<Header />);

      fireEvent.click(screen.getByText('歌詞読込'));
      expect(useUIStore.getState().activeModal).toBe('lyrics-import');
    });

    it('出力ボタンクリックでexportモーダルが開く', () => {
      render(<Header />);

      fireEvent.click(screen.getByText('出力'));
      expect(useUIStore.getState().activeModal).toBe('export');
    });
  });

  describe('時間表示', () => {
    it('現在時間を正しくフォーマットして表示する', () => {
      useTimelineStore.setState({ currentTime: 65.5 });
      render(<Header />);
      expect(screen.getByText(/01:05\.50/)).toBeInTheDocument();
    });

    it('プロジェクトのdurationを正しくフォーマットして表示する', () => {
      useProjectStore.getState().createProject('Test');
      useProjectStore.getState().updateProject({ duration: 180 });
      render(<Header />);
      expect(screen.getByText(/03:00\.00/)).toBeInTheDocument();
    });
  });
});
