/**
 * تحميل كل ملفات الكويز — للاختبارات بس.
 * صفحات الإنتاج ما تستوردش الملف ده عشان متتجمّعش كل البيانات في نفس الـ chunk.
 */
import whoAmI from '../data/quizzes/who-am-i.json';
import paths from '../data/quizzes/paths.json';
import risk from '../data/quizzes/risk.json';
import oneQuestion from '../data/quizzes/one-question.json';
import topThree from '../data/quizzes/top-three.json';
import lineups from '../data/quizzes/lineups.json';
import cards from '../data/quizzes/cards.json';
import bank from '../data/quizzes/bank.json';
import { isLang, pickText, prepareQuiz } from './quizzes.js';

const RAW_QUIZZES = [whoAmI, paths, risk, oneQuestion, topThree, lineups, cards, bank];

const localizedCache = new Map();

/** كل الألعاب مترجمة للغة المطلوبة (للاختبارات). */
export function getQuizzes(lang = 'ar') {
  const code = isLang(lang) ? lang : 'ar';
  if (!localizedCache.has(code)) {
    const quizzes = RAW_QUIZZES.map((raw) => prepareQuiz(raw, code))
      .filter(
        (quiz) =>
          quiz.questions.length > 0 || quiz.matches.length > 0 || quiz.cards.length > 0,
      )
      .sort(
        (a, b) =>
          a.order - b.order ||
          pickText(a.title, 'ar').localeCompare(pickText(b.title, 'ar'), 'ar'),
      );
    localizedCache.set(code, quizzes);
  }
  return localizedCache.get(code);
}

export const QUIZZES = getQuizzes('ar');

export function getQuiz(id, lang = 'ar') {
  const quizzes = getQuizzes(lang);
  return quizzes.find((quiz) => quiz.id === id) ?? quizzes[0];
}

export { pickQuestion } from './quizzes.js';
