/**
 * Panel コンポーネントのテスト
 */

import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { Panel } from '../../../components/Layout/Panel';
import { useUIStore } from '../../../stores/uiStore';

describe('Panel', () => {
  beforeEach(() => {
    // 各テスト前にストアをリセット
    useUIStore.getState().reset();
  });

  describe('レンダリング', () => {
    it('子要素をレンダリングする', () => {
      render(
        <Panel>
          <div data-testid="panel-content">Panel Content</div>
        </Panel>
      );

      expect(screen.getByTestId('panel-content')).toBeInTheDocument();
    });

    it('すべてのタブをレンダリングする', () => {
      render(
        <Panel>
          <div>Content</div>
        </Panel>
      );

      expect(screen.getByText('テキスト')).toBeInTheDocument();
      expect(screen.getByText('アニメーション')).toBeInTheDocument();
      expect(screen.getByText('スタイル')).toBeInTheDocument();
    });

    it('パネルを閉じるボタンをレンダリングする', () => {
      render(
        <Panel>
          <div>Content</div>
        </Panel>
      );

      expect(screen.getByLabelText('パネルを閉じる')).toBeInTheDocument();
    });
  });

  describe('タブ切り替え', () => {
    it('デフォルトでtext-editorタブがアクティブ', () => {
      render(
        <Panel>
          <div>Content</div>
        </Panel>
      );

      const textTab = screen.getByText('テキスト');
      // アクティブなタブはbg-primaryクラスを持つ
      expect(textTab).toHaveClass('bg-primary');
    });

    it('アニメーションタブをクリックするとactivePanelが変わる', () => {
      render(
        <Panel>
          <div>Content</div>
        </Panel>
      );

      fireEvent.click(screen.getByText('アニメーション'));
      expect(useUIStore.getState().activePanel).toBe('animation');
    });

    it('スタイルタブをクリックするとactivePanelが変わる', () => {
      render(
        <Panel>
          <div>Content</div>
        </Panel>
      );

      fireEvent.click(screen.getByText('スタイル'));
      expect(useUIStore.getState().activePanel).toBe('style');
    });

    it('テキストタブをクリックするとactivePanelがtext-editorに戻る', () => {
      useUIStore.setState({ activePanel: 'animation' });

      render(
        <Panel>
          <div>Content</div>
        </Panel>
      );

      fireEvent.click(screen.getByText('テキスト'));
      expect(useUIStore.getState().activePanel).toBe('text-editor');
    });

    it('アクティブなタブが視覚的に区別される', () => {
      useUIStore.setState({ activePanel: 'animation' });

      render(
        <Panel>
          <div>Content</div>
        </Panel>
      );

      const animationTab = screen.getByText('アニメーション');
      const textTab = screen.getByText('テキスト');

      expect(animationTab).toHaveClass('bg-primary');
      expect(textTab).not.toHaveClass('bg-primary');
    });
  });

  describe('パネル折りたたみ', () => {
    it('閉じるボタンクリックでパネルが折りたたまれる', () => {
      expect(useUIStore.getState().isPanelCollapsed).toBe(false);

      render(
        <Panel>
          <div>Content</div>
        </Panel>
      );

      fireEvent.click(screen.getByLabelText('パネルを閉じる'));
      expect(useUIStore.getState().isPanelCollapsed).toBe(true);
    });

    it('パネルが折りたたまれている状態で閉じるボタンをクリックすると展開される', () => {
      useUIStore.setState({ isPanelCollapsed: true });

      render(
        <Panel>
          <div>Content</div>
        </Panel>
      );

      fireEvent.click(screen.getByLabelText('パネルを閉じる'));
      expect(useUIStore.getState().isPanelCollapsed).toBe(false);
    });
  });

  describe('ストア連携', () => {
    it('ストアのactivePanelが変わるとUIが更新される', () => {
      const { rerender } = render(
        <Panel>
          <div>Content</div>
        </Panel>
      );

      expect(screen.getByText('テキスト')).toHaveClass('bg-primary');

      act(() => {
        useUIStore.setState({ activePanel: 'style' });
      });
      rerender(
        <Panel>
          <div>Content</div>
        </Panel>
      );

      expect(screen.getByText('スタイル')).toHaveClass('bg-primary');
      expect(screen.getByText('テキスト')).not.toHaveClass('bg-primary');
    });
  });
});
