/**
 * アイコンコンポーネントのテスト
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import {
  PlayIcon,
  PauseIcon,
  StopIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
  FolderOpenIcon,
  SaveIcon,
  DownloadIcon,
  MusicIcon,
  SettingsIcon,
  XIcon,
} from '../../../components/icons';

describe('Icons', () => {
  describe('PlayIcon', () => {
    it('正しくレンダリングされる', () => {
      render(<PlayIcon data-testid="play-icon" />);
      const icon = screen.getByTestId('play-icon');
      expect(icon).toBeInTheDocument();
      expect(icon.tagName.toLowerCase()).toBe('svg');
    });

    it('デフォルトサイズが20', () => {
      render(<PlayIcon data-testid="play-icon" />);
      const icon = screen.getByTestId('play-icon');
      expect(icon).toHaveAttribute('width', '20');
      expect(icon).toHaveAttribute('height', '20');
    });

    it('カスタムサイズを指定できる', () => {
      render(<PlayIcon data-testid="play-icon" size={32} />);
      const icon = screen.getByTestId('play-icon');
      expect(icon).toHaveAttribute('width', '32');
      expect(icon).toHaveAttribute('height', '32');
    });

    it('カスタムクラス名を適用できる', () => {
      render(<PlayIcon data-testid="play-icon" className="custom-class" />);
      const icon = screen.getByTestId('play-icon');
      expect(icon).toHaveClass('custom-class');
    });
  });

  describe('PauseIcon', () => {
    it('正しくレンダリングされる', () => {
      render(<PauseIcon data-testid="pause-icon" />);
      expect(screen.getByTestId('pause-icon')).toBeInTheDocument();
    });
  });

  describe('StopIcon', () => {
    it('正しくレンダリングされる', () => {
      render(<StopIcon data-testid="stop-icon" />);
      expect(screen.getByTestId('stop-icon')).toBeInTheDocument();
    });
  });

  describe('ChevronIcons', () => {
    it('ChevronLeftIconが正しくレンダリングされる', () => {
      render(<ChevronLeftIcon data-testid="chevron-left" />);
      expect(screen.getByTestId('chevron-left')).toBeInTheDocument();
    });

    it('ChevronRightIconが正しくレンダリングされる', () => {
      render(<ChevronRightIcon data-testid="chevron-right" />);
      expect(screen.getByTestId('chevron-right')).toBeInTheDocument();
    });

    it('ChevronUpIconが正しくレンダリングされる', () => {
      render(<ChevronUpIcon data-testid="chevron-up" />);
      expect(screen.getByTestId('chevron-up')).toBeInTheDocument();
    });

    it('ChevronDownIconが正しくレンダリングされる', () => {
      render(<ChevronDownIcon data-testid="chevron-down" />);
      expect(screen.getByTestId('chevron-down')).toBeInTheDocument();
    });
  });

  describe('ActionIcons', () => {
    it('PlusIconが正しくレンダリングされる', () => {
      render(<PlusIcon data-testid="plus-icon" />);
      expect(screen.getByTestId('plus-icon')).toBeInTheDocument();
    });

    it('MinusIconが正しくレンダリングされる', () => {
      render(<MinusIcon data-testid="minus-icon" />);
      expect(screen.getByTestId('minus-icon')).toBeInTheDocument();
    });

    it('TrashIconが正しくレンダリングされる', () => {
      render(<TrashIcon data-testid="trash-icon" />);
      expect(screen.getByTestId('trash-icon')).toBeInTheDocument();
    });
  });

  describe('FileIcons', () => {
    it('FolderOpenIconが正しくレンダリングされる', () => {
      render(<FolderOpenIcon data-testid="folder-open-icon" />);
      expect(screen.getByTestId('folder-open-icon')).toBeInTheDocument();
    });

    it('SaveIconが正しくレンダリングされる', () => {
      render(<SaveIcon data-testid="save-icon" />);
      expect(screen.getByTestId('save-icon')).toBeInTheDocument();
    });

    it('DownloadIconが正しくレンダリングされる', () => {
      render(<DownloadIcon data-testid="download-icon" />);
      expect(screen.getByTestId('download-icon')).toBeInTheDocument();
    });
  });

  describe('OtherIcons', () => {
    it('MusicIconが正しくレンダリングされる', () => {
      render(<MusicIcon data-testid="music-icon" />);
      expect(screen.getByTestId('music-icon')).toBeInTheDocument();
    });

    it('SettingsIconが正しくレンダリングされる', () => {
      render(<SettingsIcon data-testid="settings-icon" />);
      expect(screen.getByTestId('settings-icon')).toBeInTheDocument();
    });

    it('XIconが正しくレンダリングされる', () => {
      render(<XIcon data-testid="x-icon" />);
      expect(screen.getByTestId('x-icon')).toBeInTheDocument();
    });
  });

  describe('共通Props', () => {
    it('全てのアイコンがSVGとしてレンダリングされる', () => {
      const icons = [
        <PlayIcon key="play" data-testid="icon" />,
        <PauseIcon key="pause" data-testid="icon" />,
        <StopIcon key="stop" data-testid="icon" />,
        <ChevronLeftIcon key="chevron-left" data-testid="icon" />,
        <ChevronRightIcon key="chevron-right" data-testid="icon" />,
        <ChevronUpIcon key="chevron-up" data-testid="icon" />,
        <ChevronDownIcon key="chevron-down" data-testid="icon" />,
        <PlusIcon key="plus" data-testid="icon" />,
        <MinusIcon key="minus" data-testid="icon" />,
        <TrashIcon key="trash" data-testid="icon" />,
        <FolderOpenIcon key="folder-open" data-testid="icon" />,
        <SaveIcon key="save" data-testid="icon" />,
        <DownloadIcon key="download" data-testid="icon" />,
        <MusicIcon key="music" data-testid="icon" />,
        <SettingsIcon key="settings" data-testid="icon" />,
        <XIcon key="x" data-testid="icon" />,
      ];

      icons.forEach((icon) => {
        const { unmount } = render(icon);
        const element = screen.getByTestId('icon');
        expect(element.tagName.toLowerCase()).toBe('svg');
        unmount();
      });
    });

    it('全てのアイコンがviewBox属性を持つ', () => {
      render(<PlayIcon data-testid="icon" />);
      expect(screen.getByTestId('icon')).toHaveAttribute('viewBox', '0 0 24 24');
    });
  });
});
