import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from '../../../components/common/Input';

describe('Input', () => {
  describe('レンダリング', () => {
    it('入力フィールドをレンダリングする', () => {
      render(<Input />);
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('placeholderを表示する', () => {
      render(<Input placeholder="入力してください" />);
      expect(screen.getByPlaceholderText('入力してください')).toBeInTheDocument();
    });

    it('valueを表示する', () => {
      render(<Input value="テスト値" onChange={() => {}} />);
      expect(screen.getByDisplayValue('テスト値')).toBeInTheDocument();
    });
  });

  describe('label プロパティ', () => {
    it('ラベルを表示する', () => {
      render(<Input label="メールアドレス" />);
      expect(screen.getByText('メールアドレス')).toBeInTheDocument();
    });

    it('ラベルとinputが正しく関連付けられる', () => {
      render(<Input label="ユーザー名" />);
      const input = screen.getByRole('textbox');
      const label = screen.getByText('ユーザー名');

      expect(label).toHaveAttribute('for', input.id);
    });

    it('カスタムidを指定できる', () => {
      render(<Input label="カスタム" id="custom-input" />);
      const input = screen.getByRole('textbox');

      expect(input).toHaveAttribute('id', 'custom-input');
    });
  });

  describe('error プロパティ', () => {
    it('エラーメッセージを表示する', () => {
      render(<Input error="入力が必要です" />);
      expect(screen.getByText('入力が必要です')).toBeInTheDocument();
    });

    it('エラー時にボーダー色が変わる', () => {
      render(<Input error="エラー" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('border-error');
    });

    it('エラーメッセージのスタイルが適用される', () => {
      render(<Input error="エラーです" />);
      const errorMessage = screen.getByText('エラーです');
      expect(errorMessage).toHaveClass('text-sm');
      expect(errorMessage).toHaveClass('text-error');
    });
  });

  describe('leftIcon プロパティ', () => {
    it('左アイコンを表示する', () => {
      const SearchIcon = () => <span data-testid="search-icon">検索</span>;
      render(<Input leftIcon={<SearchIcon />} />);

      expect(screen.getByTestId('search-icon')).toBeInTheDocument();
    });

    it('左アイコンがある場合、パディングが追加される', () => {
      const Icon = () => <span>icon</span>;
      render(<Input leftIcon={<Icon />} />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('pl-10');
    });
  });

  describe('rightIcon プロパティ', () => {
    it('右アイコンを表示する', () => {
      const ClearIcon = () => <span data-testid="clear-icon">x</span>;
      render(<Input rightIcon={<ClearIcon />} />);

      expect(screen.getByTestId('clear-icon')).toBeInTheDocument();
    });

    it('右アイコンがある場合、パディングが追加される', () => {
      const Icon = () => <span>icon</span>;
      render(<Input rightIcon={<Icon />} />);

      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('pr-10');
    });
  });

  describe('disabled プロパティ', () => {
    it('disabled=true の場合、入力が無効化される', () => {
      render(<Input disabled />);
      expect(screen.getByRole('textbox')).toBeDisabled();
    });

    it('無効化時にスタイルが適用される', () => {
      render(<Input disabled />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('disabled:opacity-50');
      expect(input).toHaveClass('disabled:cursor-not-allowed');
    });
  });

  describe('ユーザーインタラクション', () => {
    it('入力値が変更される', () => {
      const handleChange = vi.fn();
      render(<Input onChange={handleChange} />);

      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: '新しい値' } });

      expect(handleChange).toHaveBeenCalled();
    });

    it('フォーカス時にイベントが発火する', () => {
      const handleFocus = vi.fn();
      render(<Input onFocus={handleFocus} />);

      const input = screen.getByRole('textbox');
      fireEvent.focus(input);

      expect(handleFocus).toHaveBeenCalled();
    });

    it('ブラー時にイベントが発火する', () => {
      const handleBlur = vi.fn();
      render(<Input onBlur={handleBlur} />);

      const input = screen.getByRole('textbox');
      fireEvent.blur(input);

      expect(handleBlur).toHaveBeenCalled();
    });
  });

  describe('アクセシビリティ', () => {
    it('フォーカス時にリングスタイルが適用される', () => {
      render(<Input />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('focus:ring-1');
      expect(input).toHaveClass('focus:ring-primary');
    });

    it('aria属性を渡せる', () => {
      render(<Input aria-describedby="help-text" />);
      expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', 'help-text');
    });

    it('required属性を渡せる', () => {
      render(<Input required />);
      expect(screen.getByRole('textbox')).toBeRequired();
    });
  });

  describe('type プロパティ', () => {
    it('type="text" がデフォルト', () => {
      render(<Input />);
      // textboxはtype="text"のデフォルト
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('type="email" を設定できる', () => {
      render(<Input type="email" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('type', 'email');
    });

    it('type="password" を設定できる', () => {
      render(<Input type="password" />);
      const input = document.querySelector('input[type="password"]');
      expect(input).toBeInTheDocument();
    });
  });

  describe('カスタムClassName', () => {
    it('追加のclassNameが適用される', () => {
      render(<Input className="custom-class" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('custom-class');
    });
  });
});
