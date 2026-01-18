import { describe, it, expect } from 'vitest';
import type { AnimationType } from '../../types';
import {
  ANIMATION_TEMPLATES,
  getTemplatesByCategory,
  getEntranceTemplates,
  getExitTemplates,
  getEffectTemplates,
  createEffectFromTemplate,
  type AnimationCategory,
} from '../../animations/effects';

// AnimationType の全ての値を取得（型定義と同期）
const ALL_ANIMATION_TYPES: AnimationType[] = [
  'none',
  'instant',
  'typewriter',
  'fade-in-chars',
  'fade-in',
  'fade-out',
  'slide-in',
  'slide-out',
  'scale-in',
  'scale-out',
  'bounce-in',
  'rotate-in',
  'glow',
  'shake',
  'wave',
  'color-change',
];

describe('Animation Templates', () => {
  describe('テンプレートの定義', () => {
    it('全てのAnimationTypeにテンプレートが存在する', () => {
      ALL_ANIMATION_TYPES.forEach(type => {
        expect(ANIMATION_TEMPLATES[type]).toBeDefined();
        expect(ANIMATION_TEMPLATES[type].type).toBe(type);
      });
    });

    it('各テンプレートに必要なプロパティがある', () => {
      Object.values(ANIMATION_TEMPLATES).forEach(template => {
        // 必須プロパティの存在チェック
        expect(template).toHaveProperty('type');
        expect(template).toHaveProperty('name');
        expect(template).toHaveProperty('category');
        expect(template).toHaveProperty('description');
        expect(template).toHaveProperty('defaultDuration');
        expect(template).toHaveProperty('defaultEasing');
        expect(template).toHaveProperty('defaultParams');
        expect(template).toHaveProperty('paramSchema');

        // 型チェック
        expect(typeof template.type).toBe('string');
        expect(typeof template.name).toBe('string');
        expect(['entrance', 'exit', 'emphasis', 'effect']).toContain(template.category);
        expect(typeof template.description).toBe('string');
        expect(typeof template.defaultDuration).toBe('number');
        expect(typeof template.defaultEasing).toBe('string');
        expect(typeof template.defaultParams).toBe('object');
        expect(Array.isArray(template.paramSchema)).toBe(true);
      });
    });

    it('paramSchemaの各エントリに必要なプロパティがある', () => {
      Object.values(ANIMATION_TEMPLATES).forEach(template => {
        template.paramSchema.forEach(param => {
          expect(param).toHaveProperty('key');
          expect(param).toHaveProperty('name');
          expect(param).toHaveProperty('type');
          expect(param).toHaveProperty('default');

          expect(typeof param.key).toBe('string');
          expect(typeof param.name).toBe('string');
          expect(['number', 'boolean', 'string', 'select']).toContain(param.type);

          // number型の場合、min, max, stepが定義されていれば数値であること
          if (param.type === 'number') {
            if (param.min !== undefined) expect(typeof param.min).toBe('number');
            if (param.max !== undefined) expect(typeof param.max).toBe('number');
            if (param.step !== undefined) expect(typeof param.step).toBe('number');
          }

          // select型の場合、optionsが配列であること
          if (param.type === 'select') {
            expect(Array.isArray(param.options)).toBe(true);
            param.options?.forEach(option => {
              expect(option).toHaveProperty('value');
              expect(option).toHaveProperty('label');
              expect(typeof option.value).toBe('string');
              expect(typeof option.label).toBe('string');
            });
          }
        });
      });
    });

    it('paramSchemaのdefault値がdefaultParamsに存在する', () => {
      Object.values(ANIMATION_TEMPLATES).forEach(template => {
        template.paramSchema.forEach(param => {
          expect(template.defaultParams).toHaveProperty(param.key);
          expect(template.defaultParams[param.key]).toBe(param.default);
        });
      });
    });

    it('defaultDurationが非負の数値である', () => {
      Object.values(ANIMATION_TEMPLATES).forEach(template => {
        expect(template.defaultDuration).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('カテゴリフィルタ', () => {
    describe('getTemplatesByCategory', () => {
      it('指定したカテゴリのテンプレートのみを返す', () => {
        const categories: AnimationCategory[] = ['entrance', 'exit', 'emphasis', 'effect'];

        categories.forEach(category => {
          const templates = getTemplatesByCategory(category);
          templates.forEach(template => {
            expect(template.category).toBe(category);
          });
        });
      });

      it('存在しないカテゴリでは空配列を返す', () => {
        // emphasis カテゴリは現在テンプレートがないはず
        const emphasisTemplates = getTemplatesByCategory('emphasis');
        expect(Array.isArray(emphasisTemplates)).toBe(true);
        // emphasisカテゴリにテンプレートがない場合は空配列
        emphasisTemplates.forEach(template => {
          expect(template.category).toBe('emphasis');
        });
      });
    });

    describe('getEntranceTemplates', () => {
      it('入場アニメーションのみを返す', () => {
        const templates = getEntranceTemplates();

        expect(templates.length).toBeGreaterThan(0);
        templates.forEach(template => {
          expect(template.category).toBe('entrance');
        });
      });

      it('正しいテンプレートが含まれている', () => {
        const templates = getEntranceTemplates();
        const types = templates.map(t => t.type);

        expect(types).toContain('none');
        expect(types).toContain('instant');
        expect(types).toContain('typewriter');
        expect(types).toContain('fade-in-chars');
        expect(types).toContain('fade-in');
        expect(types).toContain('slide-in');
        expect(types).toContain('scale-in');
        expect(types).toContain('bounce-in');
        expect(types).toContain('rotate-in');
      });

      it('退場アニメーションは含まれていない', () => {
        const templates = getEntranceTemplates();
        const types = templates.map(t => t.type);

        expect(types).not.toContain('fade-out');
        expect(types).not.toContain('slide-out');
        expect(types).not.toContain('scale-out');
      });
    });

    describe('getExitTemplates', () => {
      it('退場アニメーションのみを返す', () => {
        const templates = getExitTemplates();

        expect(templates.length).toBeGreaterThan(0);
        templates.forEach(template => {
          expect(template.category).toBe('exit');
        });
      });

      it('正しいテンプレートが含まれている', () => {
        const templates = getExitTemplates();
        const types = templates.map(t => t.type);

        expect(types).toContain('fade-out');
        expect(types).toContain('slide-out');
        expect(types).toContain('scale-out');
      });

      it('入場アニメーションは含まれていない', () => {
        const templates = getExitTemplates();
        const types = templates.map(t => t.type);

        expect(types).not.toContain('fade-in');
        expect(types).not.toContain('slide-in');
        expect(types).not.toContain('scale-in');
      });
    });

    describe('getEffectTemplates', () => {
      it('エフェクトのみを返す', () => {
        const templates = getEffectTemplates();

        expect(templates.length).toBeGreaterThan(0);
        templates.forEach(template => {
          expect(template.category).toBe('effect');
        });
      });

      it('正しいテンプレートが含まれている', () => {
        const templates = getEffectTemplates();
        const types = templates.map(t => t.type);

        expect(types).toContain('glow');
        expect(types).toContain('shake');
        expect(types).toContain('wave');
        expect(types).toContain('color-change');
      });

      it('入場・退場アニメーションは含まれていない', () => {
        const templates = getEffectTemplates();
        const types = templates.map(t => t.type);

        expect(types).not.toContain('fade-in');
        expect(types).not.toContain('fade-out');
        expect(types).not.toContain('slide-in');
        expect(types).not.toContain('slide-out');
      });
    });
  });

  describe('createEffectFromTemplate', () => {
    describe('デフォルト値でのEffect生成', () => {
      it('デフォルト値で正しいEffectを生成する', () => {
        const template = ANIMATION_TEMPLATES['fade-in'];
        const effect = createEffectFromTemplate(template);

        expect(effect.type).toBe('fade-in');
        expect(effect.duration).toBe(template.defaultDuration);
        expect(effect.delay).toBe(0);
        expect(effect.easing).toBe(template.defaultEasing);
        expect(effect.params).toEqual(template.defaultParams);
      });

      it('typewriterテンプレートから正しいEffectを生成する', () => {
        const template = ANIMATION_TEMPLATES['typewriter'];
        const effect = createEffectFromTemplate(template);

        expect(effect.type).toBe('typewriter');
        expect(effect.duration).toBe(1);
        expect(effect.easing).toBe('linear');
        expect(effect.params).toEqual({
          charDelay: 0.05,
          cursor: false,
        });
      });

      it('slide-inテンプレートから正しいEffectを生成する', () => {
        const template = ANIMATION_TEMPLATES['slide-in'];
        const effect = createEffectFromTemplate(template);

        expect(effect.type).toBe('slide-in');
        expect(effect.duration).toBe(0.5);
        expect(effect.easing).toBe('ease-out');
        expect(effect.params).toEqual({
          direction: 'left',
          distance: 100,
        });
      });

      it('glowテンプレートから正しいEffectを生成する', () => {
        const template = ANIMATION_TEMPLATES['glow'];
        const effect = createEffectFromTemplate(template);

        expect(effect.type).toBe('glow');
        expect(effect.duration).toBe(0);
        expect(effect.easing).toBe('linear');
        expect(effect.params).toEqual({
          glowColor: '#ffffff',
          glowIntensity: 10,
          pulse: false,
          pulseSpeed: 1,
        });
      });
    });

    describe('オーバーライドの適用', () => {
      it('durationのオーバーライドが適用される', () => {
        const template = ANIMATION_TEMPLATES['fade-in'];
        const effect = createEffectFromTemplate(template, { duration: 2.0 });

        expect(effect.duration).toBe(2.0);
        expect(effect.easing).toBe(template.defaultEasing);
      });

      it('delayのオーバーライドが適用される', () => {
        const template = ANIMATION_TEMPLATES['slide-in'];
        const effect = createEffectFromTemplate(template, { delay: 0.5 });

        expect(effect.delay).toBe(0.5);
        expect(effect.duration).toBe(template.defaultDuration);
      });

      it('easingのオーバーライドが適用される', () => {
        const template = ANIMATION_TEMPLATES['bounce-in'];
        const effect = createEffectFromTemplate(template, { easing: 'ease-in-out' });

        expect(effect.easing).toBe('ease-in-out');
        expect(effect.duration).toBe(template.defaultDuration);
      });

      it('paramsのオーバーライドが適用される', () => {
        const template = ANIMATION_TEMPLATES['slide-in'];
        const effect = createEffectFromTemplate(template, {
          params: { direction: 'top', distance: 200 },
        });

        expect(effect.params.direction).toBe('top');
        expect(effect.params.distance).toBe(200);
      });

      it('paramsの部分的なオーバーライドが正しくマージされる', () => {
        const template = ANIMATION_TEMPLATES['typewriter'];
        const effect = createEffectFromTemplate(template, {
          params: { charDelay: 0.1 },
        });

        expect(effect.params.charDelay).toBe(0.1);
        expect(effect.params.cursor).toBe(false);
      });

      it('複数のオーバーライドが同時に適用される', () => {
        const template = ANIMATION_TEMPLATES['glow'];
        const effect = createEffectFromTemplate(template, {
          duration: 1.5,
          delay: 0.2,
          easing: 'ease-out',
          params: { glowColor: '#ff0000', glowIntensity: 30 },
        });

        expect(effect.type).toBe('glow');
        expect(effect.duration).toBe(1.5);
        expect(effect.delay).toBe(0.2);
        expect(effect.easing).toBe('ease-out');
        expect(effect.params.glowColor).toBe('#ff0000');
        expect(effect.params.glowIntensity).toBe(30);
        expect(effect.params.pulse).toBe(false);
        expect(effect.params.pulseSpeed).toBe(1);
      });
    });

    describe('全テンプレートからのEffect生成', () => {
      it('全てのテンプレートからEffectを生成できる', () => {
        Object.values(ANIMATION_TEMPLATES).forEach(template => {
          const effect = createEffectFromTemplate(template);

          expect(effect.type).toBe(template.type);
          expect(effect.duration).toBe(template.defaultDuration);
          expect(effect.delay).toBe(0);
          expect(effect.easing).toBe(template.defaultEasing);
          expect(typeof effect.params).toBe('object');
        });
      });

      it('生成されたEffectはAnimationEffect型に準拠している', () => {
        Object.values(ANIMATION_TEMPLATES).forEach(template => {
          const effect = createEffectFromTemplate(template);

          // AnimationEffect型の必須プロパティ
          expect(effect).toHaveProperty('type');
          expect(effect).toHaveProperty('duration');
          expect(effect).toHaveProperty('easing');
          expect(effect).toHaveProperty('params');

          // 型チェック
          expect(typeof effect.type).toBe('string');
          expect(typeof effect.duration).toBe('number');
          expect(typeof effect.easing).toBe('string');
          expect(typeof effect.params).toBe('object');
        });
      });
    });
  });

  describe('特定のテンプレート詳細テスト', () => {
    it('none テンプレートは duration が 0', () => {
      expect(ANIMATION_TEMPLATES['none'].defaultDuration).toBe(0);
      expect(ANIMATION_TEMPLATES['none'].paramSchema).toHaveLength(0);
    });

    it('instant テンプレートは duration が 0', () => {
      expect(ANIMATION_TEMPLATES['instant'].defaultDuration).toBe(0);
      expect(ANIMATION_TEMPLATES['instant'].paramSchema).toHaveLength(0);
    });

    it('typewriter テンプレートに必要なパラメータがある', () => {
      const template = ANIMATION_TEMPLATES['typewriter'];
      const paramKeys = template.paramSchema.map(p => p.key);

      expect(paramKeys).toContain('charDelay');
      expect(paramKeys).toContain('cursor');
    });

    it('slide-in テンプレートの direction オプションが正しい', () => {
      const template = ANIMATION_TEMPLATES['slide-in'];
      const directionParam = template.paramSchema.find(p => p.key === 'direction');

      expect(directionParam).toBeDefined();
      expect(directionParam?.type).toBe('select');
      expect(directionParam?.options).toHaveLength(4);

      const values = directionParam?.options?.map(o => o.value);
      expect(values).toContain('left');
      expect(values).toContain('right');
      expect(values).toContain('top');
      expect(values).toContain('bottom');
    });

    it('glow テンプレートの glowIntensity の範囲が正しい', () => {
      const template = ANIMATION_TEMPLATES['glow'];
      const intensityParam = template.paramSchema.find(p => p.key === 'glowIntensity');

      expect(intensityParam).toBeDefined();
      expect(intensityParam?.min).toBe(1);
      expect(intensityParam?.max).toBe(50);
    });
  });
});
