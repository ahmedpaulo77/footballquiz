import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { listQuestionPageFiles } from './scripts/generate-question-pages.mjs';

export default defineConfig(async () => {
  // صفحات بنك الأسئلة بتتولّد من بيانات الألعاب قبل البناء، فبنجيب أسماءها هنا
  // عشان Vite يعرف يعالجها كصفحات مستقلة (HTML ثابت فيه آلاف الأسئلة).
  const questionInputs = Object.fromEntries(
    (await listQuestionPageFiles()).map((file) => [
      file.replace(/\.html$/, ''),
      `app/${file}`,
    ])
  );

  return {
    // كود المشروع في app/ — والملفات المبنية بتتنشر في جذر الريبو
    // عشان GitHub Pages (النشر من البرانش) يلاقي index.html جاهز.
    root: 'app',
    // مسارات نسبية عشان تشتغل على GitHub Pages من غير ما نحدد اسم الريبو
    base: './',
    plugins: [react()],
    server: {
      port: 3000,
      open: false,
    },
    test: {
      environment: 'node',
      globals: true,
    },
    build: {
      outDir: '../dist',
      emptyOutDir: true,
      sourcemap: false,
      rollupOptions: {
        input: {
          // الهوم بيدج — أول ما يخش يشوف كل الألعاب
          index: 'app/index.html',
          // كل لعبة ليها صفحة HTML مستقلة = إعلانات جديدة عند كل انتقال
          'who-am-i': 'app/who-am-i.html',
          paths: 'app/paths.html',
          risk: 'app/risk.html',
          'one-question': 'app/one-question.html',
          'top-three': 'app/top-three.html',
          lineups: 'app/lineups.html',
          cards: 'app/cards.html',
          bank: 'app/bank.html',
          // صفحات المحتوى النصي — مطلوبة لمراجعة AdSense والسيو
          guides: 'app/guides.html',
          'guide-who-am-i': 'app/guide-who-am-i.html',
          'guide-paths': 'app/guide-paths.html',
          'guide-risk': 'app/guide-risk.html',
          'guide-one-question': 'app/guide-one-question.html',
          'guide-top-three': 'app/guide-top-three.html',
          'guide-lineups': 'app/guide-lineups.html',
          'guide-cards': 'app/guide-cards.html',
          'guide-bank': 'app/guide-bank.html',
          about: 'app/about.html',
          privacy: 'app/privacy.html',
          terms: 'app/terms.html',
          disclaimer: 'app/disclaimer.html',
          // قسم المقالات + صفحات تحريرية — محتوى أصلي بيقوّي قيمة الموقع عند AdSense
          articles: 'app/articles.html',
          'article-quiz-night': 'app/article-quiz-night.html',
          'article-question-ideas': 'app/article-question-ideas.html',
          'article-where-to-play': 'app/article-where-to-play.html',
          'article-host-tips': 'app/article-host-tips.html',
          'article-timing': 'app/article-timing.html',
          'article-team-balance': 'app/article-team-balance.html',
          'article-scoring': 'app/article-scoring.html',
          'article-mistakes': 'app/article-mistakes.html',
          'article-which-game': 'app/article-which-game.html',
          'article-cafe-night': 'app/article-cafe-night.html',
          'article-classroom': 'app/article-classroom.html',
          'article-question-bank': 'app/article-question-bank.html',
          contact: 'app/contact.html',
          // بنك الأسئلة — صفحات نصية ثابتة فيها كل الأسئلة والإجابات (مولّدة تلقائي)
          ...questionInputs,
        },
      },
    },
  };
});
