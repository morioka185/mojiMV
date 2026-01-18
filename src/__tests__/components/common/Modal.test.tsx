import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from '../../../components/common/Modal';

describe('Modal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    title: 'テストモーダル',
    children: <p>モーダルコンテンツ</p>,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('レンダリング', () => {
    it('isOpen=true の場合、モーダルをレンダリングする', () => {
      render(<Modal {...defaultProps} />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('テストモーダル')).toBeInTheDocument();
      expect(screen.getByText('モーダルコンテンツ')).toBeInTheDocument();
    });

    it('isOpen=false の場合、何もレンダリングしない', () => {
      render(<Modal {...defaultProps} isOpen={false} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('タイトルを表示する', () => {
      render(<Modal {...defaultProps} title="カスタムタイトル" />);
      expect(screen.getByText('カスタムタイトル')).toBeInTheDocument();
    });

    it('子要素を表示する', () => {
      render(
        <Modal {...defaultProps}>
          <div data-testid="custom-content">カスタムコンテンツ</div>
        </Modal>
      );
      expect(screen.getByTestId('custom-content')).toBeInTheDocument();
    });
  });

  describe('footer プロパティ', () => {
    it('フッターを表示する', () => {
      render(
        <Modal
          {...defaultProps}
          footer={<button>保存</button>}
        />
      );
      expect(screen.getByText('保存')).toBeInTheDocument();
    });

    it('フッターがない場合、フッター領域は表示されない', () => {
      render(<Modal {...defaultProps} />);
      // border-tを持つフッター要素がないことを確認
      const modal = screen.getByRole('dialog');
      const footerArea = modal.querySelector('.border-t:last-child');
      expect(footerArea).toBeNull();
    });
  });

  describe('size プロパティ', () => {
    it('size="sm" が適用される', () => {
      render(<Modal {...defaultProps} size="sm" />);
      const modalContent = screen.getByRole('dialog').querySelector('.max-w-sm');
      expect(modalContent).toBeInTheDocument();
    });

    it('size="md" がデフォルトで適用される', () => {
      render(<Modal {...defaultProps} />);
      const modalContent = screen.getByRole('dialog').querySelector('.max-w-md');
      expect(modalContent).toBeInTheDocument();
    });

    it('size="lg" が適用される', () => {
      render(<Modal {...defaultProps} size="lg" />);
      const modalContent = screen.getByRole('dialog').querySelector('.max-w-lg');
      expect(modalContent).toBeInTheDocument();
    });

    it('size="xl" が適用される', () => {
      render(<Modal {...defaultProps} size="xl" />);
      const modalContent = screen.getByRole('dialog').querySelector('.max-w-xl');
      expect(modalContent).toBeInTheDocument();
    });
  });

  describe('onClose イベント', () => {
    it('閉じるボタンをクリックするとonCloseが呼ばれる', () => {
      const handleClose = vi.fn();
      render(<Modal {...defaultProps} onClose={handleClose} />);

      const closeButton = screen.getByLabelText('閉じる');
      fireEvent.click(closeButton);

      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('オーバーレイをクリックするとonCloseが呼ばれる', () => {
      const handleClose = vi.fn();
      render(<Modal {...defaultProps} onClose={handleClose} />);

      // オーバーレイ（bg-black/50を持つ要素）をクリック
      const overlay = screen.getByRole('dialog').querySelector('.bg-black\\/50');
      if (overlay) {
        fireEvent.click(overlay);
      }

      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('モーダル本体をクリックしてもonCloseは呼ばれない', () => {
      const handleClose = vi.fn();
      render(<Modal {...defaultProps} onClose={handleClose} />);

      // モーダルコンテンツ部分をクリック
      const content = screen.getByText('モーダルコンテンツ');
      fireEvent.click(content);

      expect(handleClose).not.toHaveBeenCalled();
    });

    it('Escapeキーを押すとonCloseが呼ばれる', () => {
      const handleClose = vi.fn();
      render(<Modal {...defaultProps} onClose={handleClose} />);

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(handleClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('アクセシビリティ', () => {
    it('role="dialog" が設定されている', () => {
      render(<Modal {...defaultProps} />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('aria-modal="true" が設定されている', () => {
      render(<Modal {...defaultProps} />);
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    });

    it('aria-labelledby でタイトルと関連付けられている', () => {
      render(<Modal {...defaultProps} />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-labelledby', 'modal-title');
    });

    it('閉じるボタンにaria-labelがある', () => {
      render(<Modal {...defaultProps} />);
      expect(screen.getByLabelText('閉じる')).toBeInTheDocument();
    });
  });

  describe('スクロール制御', () => {
    it('モーダルが開くとbodyのoverflowがhiddenになる', () => {
      render(<Modal {...defaultProps} />);
      expect(document.body.style.overflow).toBe('hidden');
    });

    it('モーダルが閉じるとbodyのoverflowが元に戻る', () => {
      const { rerender } = render(<Modal {...defaultProps} />);
      expect(document.body.style.overflow).toBe('hidden');

      rerender(<Modal {...defaultProps} isOpen={false} />);
      expect(document.body.style.overflow).toBe('');
    });
  });

  describe('コンテンツのスクロール', () => {
    it('コンテンツ領域に max-h と overflow-auto がある', () => {
      render(<Modal {...defaultProps} />);
      const content = screen.getByText('モーダルコンテンツ').parentElement;
      expect(content).toHaveClass('max-h-[60vh]');
      expect(content).toHaveClass('overflow-auto');
    });
  });

  describe('複数のchildren', () => {
    it('複数の子要素を正しくレンダリングする', () => {
      render(
        <Modal {...defaultProps}>
          <p data-testid="child1">子要素1</p>
          <p data-testid="child2">子要素2</p>
          <p data-testid="child3">子要素3</p>
        </Modal>
      );

      expect(screen.getByTestId('child1')).toBeInTheDocument();
      expect(screen.getByTestId('child2')).toBeInTheDocument();
      expect(screen.getByTestId('child3')).toBeInTheDocument();
    });
  });
});
