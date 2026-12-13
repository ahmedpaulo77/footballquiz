import manifest from '../data/quiz-manifest.json';
import { isLang, pickText } from './quizzes.js';

/** كتالوج خفيف للصفحة الرئيسية ومبدّل الألعاب — من غير أسئلة. */
export function getQuizIndex(lang = 'ar') {
  const code = isLang(lang) ? lang : 'ar';

  return manifest
    .map((item) => ({
      id: item.id,
      emoji: item.emoji ?? '⚽',
      title: pickText(item.title, code),
      order: typeof item.order === 'number' ? item.order : 999,
      kind: item.kind ?? 'clues',
    }))
    .sort(
      (a, b) =>
        a.order - b.order || a.title.localeCompare(b.title, code === 'ar' ? 'ar' : 'en'),
    );
}
