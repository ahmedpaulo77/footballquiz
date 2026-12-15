import { describe, expect, it } from 'vitest';
import { UI, fill, getUi } from './i18n.js';

function keyTree(value, prefix = '') {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) {
    return [prefix];
  }

  return Object.keys(value).flatMap((key) =>
    keyTree(value[key], prefix ? `${prefix}.${key}` : key),
  );
}

describe('i18n', () => {
  it('UI.ar و UI.en لهم نفس شجرة المفاتيح', () => {
    const arKeys = keyTree(UI.ar).sort();
    const enKeys = keyTree(UI.en).sort();
    expect(enKeys).toEqual(arKeys);
  });

  it('getUi بيرجع العربي لو اللغة مش معروفة', () => {
    expect(getUi('fr').brand).toBe(UI.ar.brand);
  });

  it('fill بيعوّض الـ placeholders', () => {
    expect(fill('Hello {name}', { name: 'Ali' })).toBe('Hello Ali');
    expect(fill('Keep {missing}', {})).toBe('Keep {missing}');
  });

  it('كل kind في tips موجود في النسختين', () => {
    const kinds = ['clues', 'path', 'risk', 'points', 'top3', 'lineups', 'cards', 'bank'];
    for (const kind of kinds) {
      expect(UI.ar.tips[kind], `ar.${kind}`).toBeTruthy();
      expect(UI.en.tips[kind], `en.${kind}`).toBeTruthy();
    }
  });
});
