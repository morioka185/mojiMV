/**
 * MainLayout コンポーネントのテスト
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { MainLayout } from '../../../components/Layout/MainLayout';
import { useUIStore } from '../../../stores/uiStore';

// テスト用のモックコンテンツ
const mockHeader = <div data-testid="header">Header Content</div>;
const mockPreview = <div data-testid="preview">Preview Content</div>;
const mockPanel = <div data-testid="panel">Panel Content</div>;
const mockTimeline = <div data-testid="timeline">Timeline Content</div>;

describe('MainLayout', () => {
  beforeEach(() => {
    // 各テスト前にストアをリセット
    useUIStore.getState().reset();
  });

  describe('レンダリング', () => {
    it('すべてのコンテンツ領域をレンダリングする', () => {
      render(
        <MainLayout
          header={mockHeader}
          preview={mockPreview}
          panel={mockPanel}
          timeline={mockTimeline}
        />
      );

      expect(screen.getByTestId('header')).toBeInTheDocument();
      expect(screen.getByTestId('preview')).toBeInTheDocument();
      expect(screen.getByTestId('panel')).toBeInTheDocument();
      expect(screen.getByTestId('timeline')).toBeInTheDocument();
    });

    it('ヘッダーがheaderタグ内にレンダリングされる', () => {
      render(
        <MainLayout
          header={mockHeader}
          preview={mockPreview}
          panel={mockPanel}
          timeline={mockTimeline}
        />
      );

      const header = screen.getByTestId('header');
      expect(header.closest('header')).toBeInTheDocument();
    });

    it('プレビューがmainタグ内にレンダリングされる', () => {
      render(
        <MainLayout
          header={mockHeader}
          preview={mockPreview}
          panel={mockPanel}
          timeline={mockTimeline}
        />
      );

      const preview = screen.getByTestId('preview');
      expect(preview.closest('main')).toBeInTheDocument();
    });

    it('パネルがasideタグ内にレンダリングされる', () => {
      render(
        <MainLayout
          header={mockHeader}
          preview={mockPreview}
          panel={mockPanel}
          timeline={mockTimeline}
        />
      );

      const panel = screen.getByTestId('panel');
      expect(panel.closest('aside')).toBeInTheDocument();
    });
  });

  describe('パネルの折りたたみ', () => {
    it('パネルが折りたたまれていない場合、パネルが表示される', () => {
      useUIStore.setState({ isPanelCollapsed: false });

      render(
        <MainLayout
          header={mockHeader}
          preview={mockPreview}
          panel={mockPanel}
          timeline={mockTimeline}
        />
      );

      expect(screen.getByTestId('panel')).toBeInTheDocument();
    });

    it('パネルが折りたたまれている場合、パネルが非表示になる', () => {
      useUIStore.setState({ isPanelCollapsed: true });

      render(
        <MainLayout
          header={mockHeader}
          preview={mockPreview}
          panel={mockPanel}
          timeline={mockTimeline}
        />
      );

      expect(screen.queryByTestId('panel')).not.toBeInTheDocument();
    });
  });

  describe('タイムラインの折りたたみ', () => {
    it('タイムラインが折りたたまれていない場合、タイムラインが表示される', () => {
      useUIStore.setState({ isTimelineCollapsed: false });

      render(
        <MainLayout
          header={mockHeader}
          preview={mockPreview}
          panel={mockPanel}
          timeline={mockTimeline}
        />
      );

      expect(screen.getByTestId('timeline')).toBeInTheDocument();
    });

    it('タイムラインが折りたたまれている場合、タイムラインが非表示になる', () => {
      useUIStore.setState({ isTimelineCollapsed: true });

      render(
        <MainLayout
          header={mockHeader}
          preview={mockPreview}
          panel={mockPanel}
          timeline={mockTimeline}
        />
      );

      expect(screen.queryByTestId('timeline')).not.toBeInTheDocument();
    });
  });

  describe('タイムラインの高さ', () => {
    it('タイムラインにtimelineHeight値が適用される', () => {
      const testHeight = 300;
      useUIStore.setState({ timelineHeight: testHeight, isTimelineCollapsed: false });

      render(
        <MainLayout
          header={mockHeader}
          preview={mockPreview}
          panel={mockPanel}
          timeline={mockTimeline}
        />
      );

      const timelineContainer = screen.getByTestId('timeline').parentElement;
      expect(timelineContainer).toHaveStyle({ height: `${testHeight}px` });
    });
  });
});
