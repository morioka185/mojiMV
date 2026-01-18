import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../../../components/common/Button';

describe('Button', () => {
  describe('レンダリング', () => {
    it('childrenを正しくレンダリングする', () => {
      render(<Button>テストボタン</Button>);
      expect(screen.getByRole('button', { name: 'テストボタン' })).toBeInTheDocument();
    });

    it('デフォルトのスタイルが適用される', () => {
      render(<Button>ボタン</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('bg-surface');
      expect(button).toHaveClass('h-10');
    });
  });

  describe('variant プロパティ', () => {
    it('variant="default" が適用される', () => {
      render(<Button variant="default">デフォルト</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('bg-surface');
      expect(button).toHaveClass('border-border');
    });

    it('variant="primary" が適用される', () => {
      render(<Button variant="primary">プライマリ</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('bg-primary');
      expect(button).toHaveClass('text-white');
    });

    it('variant="ghost" が適用される', () => {
      render(<Button variant="ghost">ゴースト</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('hover:bg-surface');
    });

    it('variant="danger" が適用される', () => {
      render(<Button variant="danger">危険</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('bg-error');
      expect(button).toHaveClass('text-white');
    });
  });

  describe('size プロパティ', () => {
    it('size="sm" が適用される', () => {
      render(<Button size="sm">小</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('h-8');
      expect(button).toHaveClass('px-3');
      expect(button).toHaveClass('text-sm');
    });

    it('size="md" がデフォルトで適用される', () => {
      render(<Button>中</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('h-10');
      expect(button).toHaveClass('px-4');
    });

    it('size="lg" が適用される', () => {
      render(<Button size="lg">大</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('h-12');
      expect(button).toHaveClass('px-6');
      expect(button).toHaveClass('text-lg');
    });

    it('size="icon" が適用される', () => {
      render(<Button size="icon">+</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('h-10');
      expect(button).toHaveClass('w-10');
    });

    it('size="icon-sm" が適用される', () => {
      render(<Button size="icon-sm">+</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('h-8');
      expect(button).toHaveClass('w-8');
    });
  });

  describe('isLoading プロパティ', () => {
    it('isLoading=true の場合、スピナーが表示される', () => {
      render(<Button isLoading>読み込み中</Button>);
      const button = screen.getByRole('button');
      expect(button.querySelector('svg')).toBeInTheDocument();
      expect(button).toBeDisabled();
    });

    it('isLoading=true の場合、childrenが非表示になる', () => {
      render(<Button isLoading>読み込み中</Button>);
      expect(screen.queryByText('読み込み中')).not.toBeInTheDocument();
    });

    it('isLoading=false の場合、childrenが表示される', () => {
      render(<Button isLoading={false}>表示される</Button>);
      expect(screen.getByText('表示される')).toBeInTheDocument();
    });
  });

  describe('disabled プロパティ', () => {
    it('disabled=true の場合、ボタンが無効化される', () => {
      render(<Button disabled>無効</Button>);
      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('disabled=false の場合、ボタンが有効になる', () => {
      render(<Button disabled={false}>有効</Button>);
      expect(screen.getByRole('button')).not.toBeDisabled();
    });

    it('無効化時に opacity クラスが適用される', () => {
      render(<Button disabled>無効</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('disabled:opacity-50');
    });
  });

  describe('ユーザーインタラクション', () => {
    it('クリックイベントが発火する', () => {
      const handleClick = vi.fn();
      render(<Button onClick={handleClick}>クリック</Button>);

      fireEvent.click(screen.getByRole('button'));

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('disabled時はクリックイベントが発火しない', () => {
      const handleClick = vi.fn();
      render(<Button onClick={handleClick} disabled>クリック</Button>);

      fireEvent.click(screen.getByRole('button'));

      expect(handleClick).not.toHaveBeenCalled();
    });

    it('isLoading時はクリックイベントが発火しない', () => {
      const handleClick = vi.fn();
      render(<Button onClick={handleClick} isLoading>クリック</Button>);

      fireEvent.click(screen.getByRole('button'));

      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('アクセシビリティ', () => {
    it('ボタンにフォーカスリングのスタイルがある', () => {
      render(<Button>フォーカス</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('focus:ring-2');
      expect(button).toHaveClass('focus:ring-primary');
    });

    it('type属性をpropsで渡せる', () => {
      render(<Button type="submit">送信</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
    });

    it('aria属性を渡せる', () => {
      render(<Button aria-label="カスタムラベル">ボタン</Button>);
      expect(screen.getByLabelText('カスタムラベル')).toBeInTheDocument();
    });
  });

  describe('カスタムClassName', () => {
    it('追加のclassNameが適用される', () => {
      render(<Button className="custom-class">カスタム</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('custom-class');
    });

    it('既存のスタイルと組み合わせて適用される', () => {
      render(<Button className="ml-4" variant="primary">カスタム</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('ml-4');
      expect(button).toHaveClass('bg-primary');
    });
  });
});
