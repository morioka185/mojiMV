import { describe, it, expect, beforeEach } from 'vitest';
import { useProjectStore, selectProject, selectElements, selectAudioFile, selectDuration, selectIsDirty } from '../../stores/projectStore';
import type { Project, TextElement, AudioFile } from '../../types';
import { createDefaultProject, createDefaultTextElement } from '../../types';

// テスト用のヘルパー関数
const resetStore = () => {
  useProjectStore.setState({ project: null, isDirty: false });
};

// テスト用のモックデータ
const createMockAudioFile = (): AudioFile => ({
  id: 'audio-1',
  name: 'test.mp3',
  url: 'blob:http://localhost/test',
  duration: 180,
  waveformData: new Float32Array([0, 0.5, 1, 0.5, 0]),
});

const createMockTextElement = (overrides?: Partial<TextElement>): TextElement =>
  createDefaultTextElement({
    id: `element-${Math.random().toString(36).substring(7)}`,
    text: 'テスト',
    startTime: 0,
    endTime: 5,
    ...overrides,
  });

describe('projectStore', () => {
  beforeEach(() => {
    resetStore();
  });

  // ==========================================================================
  // プロジェクト作成・読込・クリア
  // ==========================================================================
  describe('プロジェクト管理', () => {
    describe('createProject', () => {
      it('デフォルト名で新規プロジェクトを作成する', () => {
        const { createProject } = useProjectStore.getState();

        createProject();

        const state = useProjectStore.getState();
        expect(state.project).not.toBeNull();
        expect(state.project?.name).toBe('新規プロジェクト');
        expect(state.project?.elements).toEqual([]);
        expect(state.isDirty).toBe(false);
      });

      it('指定した名前で新規プロジェクトを作成する', () => {
        const { createProject } = useProjectStore.getState();

        createProject('マイプロジェクト');

        const state = useProjectStore.getState();
        expect(state.project?.name).toBe('マイプロジェクト');
      });

      it('プロジェクト作成時にデフォルト値が設定される', () => {
        const { createProject } = useProjectStore.getState();

        createProject();

        const state = useProjectStore.getState();
        expect(state.project?.width).toBe(1920);
        expect(state.project?.height).toBe(1080);
        expect(state.project?.fps).toBe(30);
        expect(state.project?.duration).toBe(60);
        expect(state.project?.backgroundColor).toBe('#000000');
      });
    });

    describe('loadProject', () => {
      it('既存のプロジェクトを読み込む', () => {
        const { loadProject } = useProjectStore.getState();
        const project = createDefaultProject({ name: '読込プロジェクト' });

        loadProject(project);

        const state = useProjectStore.getState();
        expect(state.project).toEqual(project);
        expect(state.isDirty).toBe(false);
      });

      it('要素を含むプロジェクトを読み込む', () => {
        const { loadProject } = useProjectStore.getState();
        const elements = [createMockTextElement({ text: '歌詞1' }), createMockTextElement({ text: '歌詞2' })];
        const project = createDefaultProject({ elements });

        loadProject(project);

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(2);
      });
    });

    describe('updateProject', () => {
      it('プロジェクトのプロパティを更新する', () => {
        const { createProject, updateProject } = useProjectStore.getState();
        createProject();

        updateProject({ name: '更新後の名前', backgroundColor: '#ffffff' });

        const state = useProjectStore.getState();
        expect(state.project?.name).toBe('更新後の名前');
        expect(state.project?.backgroundColor).toBe('#ffffff');
        expect(state.isDirty).toBe(true);
      });

      it('プロジェクトがない場合は何もしない', () => {
        const { updateProject } = useProjectStore.getState();

        updateProject({ name: '更新後の名前' });

        const state = useProjectStore.getState();
        expect(state.project).toBeNull();
      });

      it('updatedAtが更新される', () => {
        const { createProject, updateProject } = useProjectStore.getState();
        createProject();
        const originalUpdatedAt = useProjectStore.getState().project?.updatedAt;

        // 少し待ってから更新
        updateProject({ name: '更新後' });

        const state = useProjectStore.getState();
        expect(state.project?.updatedAt).toBeGreaterThanOrEqual(originalUpdatedAt ?? 0);
      });
    });

    describe('clearProject', () => {
      it('プロジェクトをクリアする', () => {
        const { createProject, clearProject } = useProjectStore.getState();
        createProject();

        clearProject();

        const state = useProjectStore.getState();
        expect(state.project).toBeNull();
        expect(state.isDirty).toBe(false);
      });
    });
  });

  // ==========================================================================
  // 音声ファイル設定
  // ==========================================================================
  describe('音声ファイル', () => {
    describe('setAudioFile', () => {
      it('音声ファイルを設定する', () => {
        const { createProject, setAudioFile } = useProjectStore.getState();
        createProject();
        const audio = createMockAudioFile();

        setAudioFile(audio);

        const state = useProjectStore.getState();
        expect(state.project?.audioFile).toEqual(audio);
        expect(state.isDirty).toBe(true);
      });

      it('音声ファイル設定時にdurationが更新される', () => {
        const { createProject, setAudioFile } = useProjectStore.getState();
        createProject();
        const audio = createMockAudioFile(); // duration: 180

        setAudioFile(audio);

        const state = useProjectStore.getState();
        expect(state.project?.duration).toBe(180);
      });

      it('音声ファイルをundefinedで削除する', () => {
        const { createProject, setAudioFile } = useProjectStore.getState();
        createProject();
        setAudioFile(createMockAudioFile());

        setAudioFile(undefined);

        const state = useProjectStore.getState();
        expect(state.project?.audioFile).toBeUndefined();
      });

      it('音声ファイル削除時はdurationが維持される', () => {
        const { createProject, setAudioFile } = useProjectStore.getState();
        createProject();
        setAudioFile(createMockAudioFile()); // duration: 180

        setAudioFile(undefined);

        const state = useProjectStore.getState();
        // undefinedの場合は既存のdurationを維持
        expect(state.project?.duration).toBe(180);
      });

      it('プロジェクトがない場合は何もしない', () => {
        const { setAudioFile } = useProjectStore.getState();

        setAudioFile(createMockAudioFile());

        const state = useProjectStore.getState();
        expect(state.project).toBeNull();
      });
    });
  });

  // ==========================================================================
  // 要素のCRUD操作
  // ==========================================================================
  describe('要素のCRUD', () => {
    describe('addElement', () => {
      it('要素を追加する', () => {
        const { createProject, addElement } = useProjectStore.getState();
        createProject();
        const element = createMockTextElement();

        addElement(element);

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(1);
        expect(state.project?.elements[0]).toEqual(element);
        expect(state.isDirty).toBe(true);
      });

      it('複数の要素をstartTime順にソートして保持する', () => {
        const { createProject, addElement } = useProjectStore.getState();
        createProject();
        const element1 = createMockTextElement({ startTime: 10, endTime: 15 });
        const element2 = createMockTextElement({ startTime: 5, endTime: 10 });
        const element3 = createMockTextElement({ startTime: 15, endTime: 20 });

        addElement(element1);
        addElement(element2);
        addElement(element3);

        const state = useProjectStore.getState();
        expect(state.project?.elements[0].startTime).toBe(5);
        expect(state.project?.elements[1].startTime).toBe(10);
        expect(state.project?.elements[2].startTime).toBe(15);
      });

      it('プロジェクトがない場合は何もしない', () => {
        const { addElement } = useProjectStore.getState();

        addElement(createMockTextElement());

        const state = useProjectStore.getState();
        expect(state.project).toBeNull();
      });
    });

    describe('updateElement', () => {
      it('要素を更新する', () => {
        const { createProject, addElement, updateElement } = useProjectStore.getState();
        createProject();
        const element = createMockTextElement({ id: 'test-id', text: '元のテキスト' });
        addElement(element);

        updateElement('test-id', { text: '更新後のテキスト' });

        const state = useProjectStore.getState();
        expect(state.project?.elements[0].text).toBe('更新後のテキスト');
      });

      it('startTime更新時にソートし直す', () => {
        const { createProject, addElement, updateElement } = useProjectStore.getState();
        createProject();
        const element1 = createMockTextElement({ id: 'elem-1', startTime: 5 });
        const element2 = createMockTextElement({ id: 'elem-2', startTime: 10 });
        addElement(element1);
        addElement(element2);

        updateElement('elem-2', { startTime: 2 }); // elem-2を先頭に

        const state = useProjectStore.getState();
        expect(state.project?.elements[0].id).toBe('elem-2');
        expect(state.project?.elements[1].id).toBe('elem-1');
      });

      it('存在しない要素IDの場合は何もしない', () => {
        const { createProject, addElement, updateElement } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ text: '元のテキスト' }));

        updateElement('non-existent', { text: '更新後' });

        const state = useProjectStore.getState();
        expect(state.project?.elements[0].text).toBe('元のテキスト');
      });
    });

    describe('removeElement', () => {
      it('要素を削除する', () => {
        const { createProject, addElement, removeElement } = useProjectStore.getState();
        createProject();
        const element = createMockTextElement({ id: 'delete-me' });
        addElement(element);

        removeElement('delete-me');

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(0);
        expect(state.isDirty).toBe(true);
      });

      it('存在しない要素IDの場合も正常に動作する', () => {
        const { createProject, addElement, removeElement } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ id: 'keep-me' }));

        removeElement('non-existent');

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(1);
      });
    });

    describe('duplicateElement', () => {
      it('要素を複製する', () => {
        const { createProject, addElement, duplicateElement } = useProjectStore.getState();
        createProject();
        const element = createMockTextElement({ id: 'original', text: 'オリジナル', startTime: 5, endTime: 10 });
        addElement(element);

        const duplicated = duplicateElement('original');

        expect(duplicated).not.toBeNull();
        expect(duplicated?.id).not.toBe('original');
        expect(duplicated?.text).toBe('オリジナル');
        expect(duplicated?.startTime).toBe(6); // +1秒ずれる
        expect(duplicated?.endTime).toBe(11); // +1秒ずれる
      });

      it('複製後、プロジェクトに追加される', () => {
        const { createProject, addElement, duplicateElement } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ id: 'original' }));

        duplicateElement('original');

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(2);
      });

      it('存在しない要素IDの場合はnullを返す', () => {
        const { createProject, duplicateElement } = useProjectStore.getState();
        createProject();

        const result = duplicateElement('non-existent');

        expect(result).toBeNull();
      });

      it('プロジェクトがない場合はnullを返す', () => {
        const { duplicateElement } = useProjectStore.getState();

        const result = duplicateElement('some-id');

        expect(result).toBeNull();
      });
    });
  });

  // ==========================================================================
  // 複数要素の一括追加（歌詞インポート）
  // ==========================================================================
  describe('複数要素操作', () => {
    describe('addElements', () => {
      it('複数の要素を一括追加する', () => {
        const { createProject, addElements } = useProjectStore.getState();
        createProject();
        const elements = [
          createMockTextElement({ text: '歌詞1', startTime: 0 }),
          createMockTextElement({ text: '歌詞2', startTime: 5 }),
          createMockTextElement({ text: '歌詞3', startTime: 10 }),
        ];

        addElements(elements);

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(3);
        expect(state.isDirty).toBe(true);
      });

      it('追加後にstartTime順でソートされる', () => {
        const { createProject, addElements } = useProjectStore.getState();
        createProject();
        const elements = [
          createMockTextElement({ text: '歌詞3', startTime: 10 }),
          createMockTextElement({ text: '歌詞1', startTime: 0 }),
          createMockTextElement({ text: '歌詞2', startTime: 5 }),
        ];

        addElements(elements);

        const state = useProjectStore.getState();
        expect(state.project?.elements[0].text).toBe('歌詞1');
        expect(state.project?.elements[1].text).toBe('歌詞2');
        expect(state.project?.elements[2].text).toBe('歌詞3');
      });

      it('既存の要素に追加される', () => {
        const { createProject, addElement, addElements } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ text: '既存', startTime: 0 }));

        addElements([createMockTextElement({ text: '新規1', startTime: 5 })]);

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(2);
      });

      it('空の配列を追加しても問題ない', () => {
        const { createProject, addElements } = useProjectStore.getState();
        createProject();

        addElements([]);

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(0);
      });
    });

    describe('removeElements', () => {
      it('複数の要素を一括削除する', () => {
        const { createProject, addElements, removeElements } = useProjectStore.getState();
        createProject();
        addElements([
          createMockTextElement({ id: 'elem-1' }),
          createMockTextElement({ id: 'elem-2' }),
          createMockTextElement({ id: 'elem-3' }),
        ]);

        removeElements(['elem-1', 'elem-3']);

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(1);
        expect(state.project?.elements[0].id).toBe('elem-2');
      });

      it('存在しないIDが含まれていても正常に動作する', () => {
        const { createProject, addElement, removeElements } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ id: 'elem-1' }));

        removeElements(['elem-1', 'non-existent']);

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(0);
      });
    });

    describe('clearElements', () => {
      it('すべての要素をクリアする', () => {
        const { createProject, addElements, clearElements } = useProjectStore.getState();
        createProject();
        addElements([
          createMockTextElement(),
          createMockTextElement(),
          createMockTextElement(),
        ]);

        clearElements();

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(0);
        expect(state.isDirty).toBe(true);
      });
    });
  });

  // ==========================================================================
  // 要素の移動・リサイズ
  // ==========================================================================
  describe('要素の移動・リサイズ', () => {
    describe('moveElement', () => {
      it('要素を新しい時間位置に移動する', () => {
        const { createProject, addElement, moveElement } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ id: 'move-me', startTime: 5, endTime: 10 }));

        moveElement('move-me', 15);

        const state = useProjectStore.getState();
        expect(state.project?.elements[0].startTime).toBe(15);
        expect(state.project?.elements[0].endTime).toBe(20); // 同じdurationを維持
      });

      it('移動後にソートし直される', () => {
        const { createProject, addElements, moveElement } = useProjectStore.getState();
        createProject();
        addElements([
          createMockTextElement({ id: 'elem-1', startTime: 0, endTime: 5 }),
          createMockTextElement({ id: 'elem-2', startTime: 10, endTime: 15 }),
        ]);

        moveElement('elem-2', 3); // elem-2を前に移動

        const state = useProjectStore.getState();
        expect(state.project?.elements[0].id).toBe('elem-1');
        expect(state.project?.elements[1].id).toBe('elem-2');
        expect(state.project?.elements[1].startTime).toBe(3);
      });

      it('存在しない要素IDの場合は何もしない', () => {
        const { createProject, addElement, moveElement } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ id: 'elem-1', startTime: 5 }));

        moveElement('non-existent', 10);

        const state = useProjectStore.getState();
        expect(state.project?.elements[0].startTime).toBe(5);
      });
    });

    describe('resizeElement', () => {
      it('要素のサイズを変更する', () => {
        const { createProject, addElement, resizeElement } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ id: 'resize-me', startTime: 5, endTime: 10 }));

        resizeElement('resize-me', 3, 15);

        const state = useProjectStore.getState();
        expect(state.project?.elements[0].startTime).toBe(3);
        expect(state.project?.elements[0].endTime).toBe(15);
      });

      it('endTimeがstartTime以下にならないよう保証する', () => {
        const { createProject, addElement, resizeElement } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ id: 'resize-me', startTime: 5, endTime: 10 }));

        resizeElement('resize-me', 10, 8); // endTime < startTime

        const state = useProjectStore.getState();
        expect(state.project?.elements[0].startTime).toBe(10);
        expect(state.project?.elements[0].endTime).toBeGreaterThan(10);
      });

      it('存在しない要素IDの場合は何もしない', () => {
        const { createProject, addElement, resizeElement } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ id: 'elem-1', startTime: 5, endTime: 10 }));

        resizeElement('non-existent', 0, 20);

        const state = useProjectStore.getState();
        expect(state.project?.elements[0].startTime).toBe(5);
        expect(state.project?.elements[0].endTime).toBe(10);
      });
    });
  });

  // ==========================================================================
  // ダーティフラグの管理
  // ==========================================================================
  describe('ダーティフラグ', () => {
    describe('setDirty', () => {
      it('ダーティフラグをtrueに設定する', () => {
        const { setDirty } = useProjectStore.getState();

        setDirty(true);

        expect(useProjectStore.getState().isDirty).toBe(true);
      });

      it('ダーティフラグをfalseに設定する', () => {
        const { createProject, updateProject, setDirty } = useProjectStore.getState();
        createProject();
        updateProject({ name: '変更' }); // isDirty = true になる

        setDirty(false);

        expect(useProjectStore.getState().isDirty).toBe(false);
      });
    });

    describe('自動ダーティフラグ', () => {
      it('updateProject後にisDirtyがtrueになる', () => {
        const { createProject, updateProject } = useProjectStore.getState();
        createProject();

        updateProject({ name: '変更' });

        expect(useProjectStore.getState().isDirty).toBe(true);
      });

      it('addElement後にisDirtyがtrueになる', () => {
        const { createProject, addElement } = useProjectStore.getState();
        createProject();

        addElement(createMockTextElement());

        expect(useProjectStore.getState().isDirty).toBe(true);
      });

      it('loadProject後はisDirtyがfalseになる', () => {
        const { createProject, updateProject, loadProject } = useProjectStore.getState();
        createProject();
        updateProject({ name: '変更' }); // isDirty = true

        loadProject(createDefaultProject());

        expect(useProjectStore.getState().isDirty).toBe(false);
      });
    });
  });

  // ==========================================================================
  // JSON エクスポート/インポート
  // ==========================================================================
  describe('JSON変換', () => {
    describe('exportToJson', () => {
      it('プロジェクトをJSON文字列にエクスポートする', () => {
        const { createProject, exportToJson } = useProjectStore.getState();
        createProject('テストプロジェクト');

        const json = exportToJson();
        const parsed = JSON.parse(json) as Project;

        expect(parsed.name).toBe('テストプロジェクト');
      });

      it('プロジェクトがない場合は空オブジェクトを返す', () => {
        const { exportToJson } = useProjectStore.getState();

        const json = exportToJson();

        expect(json).toBe('{}');
      });

      it('要素を含むプロジェクトをエクスポートする', () => {
        const { createProject, addElement, exportToJson } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ text: '歌詞' }));

        const json = exportToJson();
        const parsed = JSON.parse(json) as Project;

        expect(parsed.elements).toHaveLength(1);
        expect(parsed.elements[0].text).toBe('歌詞');
      });

      it('AudioFileのwaveformDataを配列としてシリアライズする', () => {
        const { createProject, setAudioFile, exportToJson } = useProjectStore.getState();
        createProject();
        setAudioFile(createMockAudioFile());

        const json = exportToJson();
        const parsed = JSON.parse(json) as { audioFile: { waveformData: number[] } };

        expect(Array.isArray(parsed.audioFile.waveformData)).toBe(true);
        expect(parsed.audioFile.waveformData).toEqual([0, 0.5, 1, 0.5, 0]);
      });
    });

    describe('importFromJson', () => {
      it('JSON文字列からプロジェクトをインポートする', () => {
        const { createProject, exportToJson, clearProject, importFromJson } = useProjectStore.getState();
        createProject('インポートテスト');
        const json = exportToJson();
        clearProject();

        const result = importFromJson(json);

        expect(result).toBe(true);
        const state = useProjectStore.getState();
        expect(state.project?.name).toBe('インポートテスト');
        expect(state.isDirty).toBe(false);
      });

      it('不正なJSONの場合はfalseを返す', () => {
        const { importFromJson } = useProjectStore.getState();

        const result = importFromJson('invalid json');

        expect(result).toBe(false);
      });

      it('必須フィールドがない場合はfalseを返す', () => {
        const { importFromJson } = useProjectStore.getState();

        const result = importFromJson('{"name": "test"}'); // idとelementsがない

        expect(result).toBe(false);
      });

      it('AudioFileのwaveformDataをFloat32Arrayに復元する', () => {
        const { createProject, setAudioFile, exportToJson, clearProject, importFromJson } = useProjectStore.getState();
        createProject();
        setAudioFile(createMockAudioFile());
        const json = exportToJson();
        clearProject();

        importFromJson(json);

        const state = useProjectStore.getState();
        expect(state.project?.audioFile?.waveformData).toBeInstanceOf(Float32Array);
      });

      it('要素を含むプロジェクトをインポートする', () => {
        const { createProject, addElements, exportToJson, clearProject, importFromJson } = useProjectStore.getState();
        createProject();
        addElements([
          createMockTextElement({ text: '歌詞1' }),
          createMockTextElement({ text: '歌詞2' }),
        ]);
        const json = exportToJson();
        clearProject();

        importFromJson(json);

        const state = useProjectStore.getState();
        expect(state.project?.elements).toHaveLength(2);
      });
    });
  });

  // ==========================================================================
  // 要素取得ヘルパー
  // ==========================================================================
  describe('要素取得ヘルパー', () => {
    describe('getElementById', () => {
      it('IDで要素を取得する', () => {
        const { createProject, addElement, getElementById } = useProjectStore.getState();
        createProject();
        const element = createMockTextElement({ id: 'find-me', text: '検索対象' });
        addElement(element);

        const found = getElementById('find-me');

        expect(found?.text).toBe('検索対象');
      });

      it('存在しないIDの場合はundefinedを返す', () => {
        const { createProject, getElementById } = useProjectStore.getState();
        createProject();

        const found = getElementById('non-existent');

        expect(found).toBeUndefined();
      });

      it('プロジェクトがない場合はundefinedを返す', () => {
        const { getElementById } = useProjectStore.getState();

        const found = getElementById('any-id');

        expect(found).toBeUndefined();
      });
    });

    describe('getElementsByTimeRange', () => {
      it('指定した時間範囲内の要素を取得する', () => {
        const { createProject, addElements, getElementsByTimeRange } = useProjectStore.getState();
        createProject();
        addElements([
          createMockTextElement({ id: 'elem-1', startTime: 0, endTime: 5 }),
          createMockTextElement({ id: 'elem-2', startTime: 3, endTime: 8 }),
          createMockTextElement({ id: 'elem-3', startTime: 10, endTime: 15 }),
        ]);

        const found = getElementsByTimeRange(2, 6);

        expect(found).toHaveLength(2);
        expect(found.map((e) => e.id)).toContain('elem-1');
        expect(found.map((e) => e.id)).toContain('elem-2');
      });

      it('範囲外の要素は含まない', () => {
        const { createProject, addElements, getElementsByTimeRange } = useProjectStore.getState();
        createProject();
        addElements([
          createMockTextElement({ id: 'elem-1', startTime: 0, endTime: 5 }),
          createMockTextElement({ id: 'elem-2', startTime: 10, endTime: 15 }),
        ]);

        const found = getElementsByTimeRange(6, 9);

        expect(found).toHaveLength(0);
      });

      it('プロジェクトがない場合は空配列を返す', () => {
        const { getElementsByTimeRange } = useProjectStore.getState();

        const found = getElementsByTimeRange(0, 10);

        expect(found).toEqual([]);
      });

      it('部分的に重なる要素も含まれる', () => {
        const { createProject, addElement, getElementsByTimeRange } = useProjectStore.getState();
        createProject();
        addElement(createMockTextElement({ id: 'elem-1', startTime: 5, endTime: 15 }));

        const found = getElementsByTimeRange(10, 20);

        expect(found).toHaveLength(1);
      });
    });
  });

  // ==========================================================================
  // セレクタ関数の動作
  // ==========================================================================
  describe('セレクタ関数', () => {
    describe('selectProject', () => {
      it('プロジェクトを返す', () => {
        const { createProject } = useProjectStore.getState();
        createProject('セレクタテスト');

        const project = selectProject(useProjectStore.getState());

        expect(project?.name).toBe('セレクタテスト');
      });

      it('プロジェクトがない場合はnullを返す', () => {
        const project = selectProject(useProjectStore.getState());

        expect(project).toBeNull();
      });
    });

    describe('selectElements', () => {
      it('要素の配列を返す', () => {
        const { createProject, addElements } = useProjectStore.getState();
        createProject();
        addElements([createMockTextElement(), createMockTextElement()]);

        const elements = selectElements(useProjectStore.getState());

        expect(elements).toHaveLength(2);
      });

      it('プロジェクトがない場合は空配列を返す', () => {
        const elements = selectElements(useProjectStore.getState());

        expect(elements).toEqual([]);
      });
    });

    describe('selectAudioFile', () => {
      it('音声ファイルを返す', () => {
        const { createProject, setAudioFile } = useProjectStore.getState();
        createProject();
        const audio = createMockAudioFile();
        setAudioFile(audio);

        const audioFile = selectAudioFile(useProjectStore.getState());

        expect(audioFile).toEqual(audio);
      });

      it('音声ファイルがない場合はundefinedを返す', () => {
        const { createProject } = useProjectStore.getState();
        createProject();

        const audioFile = selectAudioFile(useProjectStore.getState());

        expect(audioFile).toBeUndefined();
      });
    });

    describe('selectDuration', () => {
      it('durationを返す', () => {
        const { createProject, setAudioFile } = useProjectStore.getState();
        createProject();
        setAudioFile(createMockAudioFile()); // duration: 180

        const duration = selectDuration(useProjectStore.getState());

        expect(duration).toBe(180);
      });

      it('プロジェクトがない場合は0を返す', () => {
        const duration = selectDuration(useProjectStore.getState());

        expect(duration).toBe(0);
      });
    });

    describe('selectIsDirty', () => {
      it('isDirtyを返す', () => {
        const { createProject, updateProject } = useProjectStore.getState();
        createProject();
        updateProject({ name: '変更' });

        const isDirty = selectIsDirty(useProjectStore.getState());

        expect(isDirty).toBe(true);
      });

      it('初期状態ではfalseを返す', () => {
        const isDirty = selectIsDirty(useProjectStore.getState());

        expect(isDirty).toBe(false);
      });
    });
  });
});
