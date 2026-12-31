/**
 * بيولّد صفحات «بنك الأسئلة» النصية من بيانات الألعاب في app/src/data/quizzes.
 *
 * ليه؟ بيانات الألعاب كلها كانت بتتحمّل بالجافاسكريبت من ملفات JSON، يعني محركات
 * البحث (وزوار مراجعة الإعلانات) كانوا بيشوفوا صفحات فيها وصف قصير بس، ومش شايفين
 * الأسئلة الحقيقية. السكريبت ده بيحوّل نفس البيانات لصفحات HTML ثابتة فيها آلاف
 * الأسئلة والإجابات وإحصائيات اللاعبين والتشكيلات.
 *
 * الاستخدام: node scripts/generate-question-pages.mjs   (وبيشتغل تلقائي قبل البناء)
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SITE = 'https://elkwayra.com';

/** تاريخ آخر تحديث بيظهر في البيانات المنظمة. */
const CONTENT_DATE = '2027-01-01';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
const appDir = path.join(repoRoot, 'app');
const dataDir = path.join(appDir, 'src', 'data', 'quizzes');

/* ── أدوات مساعدة ───────────────────────────────────────────────────── */

/** تهريب الرموز اللي ليها معنى في HTML. */
function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** فاصلة الآلاف: 1234 → 1,234 */
function num(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

async function loadJson(name) {
  return JSON.parse(await readFile(path.join(dataDir, name), 'utf8'));
}

/* ── الهيكل المشترك بين كل الصفحات ─────────────────────────────────── */

const NAV_HTML = `      <a href="./">الرئيسية</a>
      <a href="./guides">دليل الألعاب</a>
      <a href="./questions">بنك الأسئلة</a>
      <a href="./articles">المقالات</a>
      <a href="./about">عن الموقع</a>
      <a href="./contact">تواصل</a>
      <a href="./privacy">الخصوصية</a>`;

const FOOTER_HTML = `    <footer class="site-footer">
      <p><strong>الكويرة</strong> — ألعاب كورة عربية وإنجليزية للمقدّم مع فريقين.</p>
      <nav class="footer-links" aria-label="روابط الموقع">
        <a href="./">الرئيسية</a>
        <a href="./guides">دليل الألعاب</a>
        <a href="./questions">بنك الأسئلة</a>
        <a href="./questions-who-am-i">أسئلة من أنا؟</a>
        <a href="./questions-paths">أسئلة المسار</a>
        <a href="./questions-risk">أسئلة ريسك</a>
        <a href="./questions-one-question">أسئلة 100 نقطة</a>
        <a href="./questions-top-three">أسئلة توب 3</a>
        <a href="./questions-bank">أسئلة بنك</a>
        <a href="./players-cards">إحصائيات اللاعبين</a>
        <a href="./lineups-matches">تشكيلات الماتشات</a>
        <a href="./articles">المقالات</a>
        <a href="./about">عن الموقع</a>
        <a href="./contact">تواصل</a>
        <a href="./privacy">سياسة الخصوصية</a>
        <a href="./terms">الشروط والأحكام</a>
        <a href="./disclaimer">إخلاء المسؤولية</a>
      </nav>
      <p class="footer-portfolio">
        <a href="https://ahmedpaulo77.github.io/my-portfolio/#/" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
            <path
              d="M14 4h6v6M20 4l-8 8M18 14v4a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h4"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          بورتفليو المطوّر
        </a>
      </p>
      <p class="footer-note">
        بيانات نصية فقط — بدون صور لاعبين أو شعارات أندية. © ٢٠٢٦ الكويرة
      </p>
    </footer>`;

/**
 * بيبني صفحة HTML كاملة بنفس هيكل صفحات الدليل (guide-*.html).
 */
function renderPage({ slug, title, description, keywords, kicker, h1, lead, body, breadcrumbTail }) {
  const url = `${SITE}/${slug}`;
  const schema = JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      headline: h1,
      description,
      inLanguage: 'ar',
      author: { '@type': 'Organization', name: 'الكويرة' },
      publisher: { '@type': 'Organization', name: 'الكويرة' },
      dateModified: CONTENT_DATE,
      url,
    },
    null,
    2
  );

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
  <head>
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8570947017135008"
     crossorigin="anonymous"></script>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#06050f" />

    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="keywords" content="${esc(keywords)}" />
    <meta name="robots" content="index, follow" />

    <meta property="og:type" content="article" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:locale" content="ar_EG" />
    <meta property="og:site_name" content="الكويرة" />
    <link rel="canonical" href="${url}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE}/og-image.jpg" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="الكويرة — ألعاب كورة تفاعلية بالعربي" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${SITE}/og-image.jpg" />
    <meta name="twitter:image:alt" content="الكويرة — ألعاب كورة تفاعلية بالعربي" />

    <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
    <link rel="stylesheet" href="./guides.css" />

    <script type="application/ld+json">
${schema}
    </script>
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="./"><span aria-hidden="true">⚽</span> الكويرة</a>
      <nav class="site-nav" aria-label="التنقل الرئيسي">
${NAV_HTML}
      </nav>
    </header>

    <main class="doc">
      <nav class="breadcrumb" aria-label="مسار التصفح">
        <a href="./">الرئيسية</a>
        <span aria-hidden="true">›</span>
        <a href="./questions">بنك الأسئلة</a>
        <span aria-hidden="true">›</span>
        <span>${esc(breadcrumbTail)}</span>
      </nav>

      <p class="kicker">${kicker}</p>
      <h1>${esc(h1)}</h1>
      <p class="lead">${lead}</p>

      <article class="article-body">
${body}
      </article>
    </main>

${FOOTER_HTML}
  </body>
</html>
`;
}

/* ── محتوى الصفحات ─────────────────────────────────────────────────── */

/** فقرة تعريفية مشتركة بتبدأ بيها كل صفحة في بنك الأسئلة. */
const EXPLAINER = `        <div class="note">
          <span class="note-title">الصفحة دي إيه؟</span>
          <p>
            دي نسخة نصية من الأسئلة اللي بتظهر جوه اللعبة، مكتوبة مع الإجابات عشان
            تقدر تراجعها أو تستخدمها في جلسة خاصة. اللعبة نفسها بتختار أسئلة عشوائية،
            فمش لازم تحفظ حاجة من هنا — الصفحة دي للمراجعة والبحث بس.
          </p>
        </div>`;

/** بيعمل كتلة أسئلة شائعة. */
function faqBlock(items) {
  const details = items
    .map(
      (item) => `          <details>
            <summary>${esc(item.q)}</summary>
            <p>${item.a}</p>
          </details>`
    )
    .join('\n');

  return `        <h2>أسئلة شائعة</h2>
        <div class="faq">
${details}
        </div>`;
}

/** بيعمل كارت رابط (بيستخدم في صفحة بنك الأسئلة الرئيسية). */
function guideCard(href, emoji, title, desc) {
  return `          <a class="guide-card" href="${href}">
            <span class="guide-card-emoji" aria-hidden="true">${emoji}</span>
            <span class="guide-card-body">
              <strong>${esc(title)}</strong>
              <span>${esc(desc)}</span>
            </span>
            <span class="guide-card-arrow" aria-hidden="true">←</span>
          </a>`;
}

/**
 * بيجمّع كل الأقسام: كل قسم فيه عناصره (entries) وبيتقسّم لصفحات لو طويلة.
 * دالة نقية: بتقرأ البيانات وترجّع الوصف بدون أي كتابة ملفات.
 */
async function buildGroups() {
  const [whoAmI, pathsData, risk, oneQuestion, topThree, bank, cards, lineups] = await Promise.all([
    loadJson('who-am-i.json'),
    loadJson('paths.json'),
    loadJson('risk.json'),
    loadJson('one-question.json'),
    loadJson('top-three.json'),
    loadJson('bank.json'),
    loadJson('cards.json'),
    loadJson('lineups.json'),
  ]);

  const groups = [];

  /* — 1. من أنا؟ — */
  groups.push({
    slug: 'questions-who-am-i',
    navTitle: 'أسئلة من أنا؟',
    emoji: '⚽',
    cardDesc: `${num(whoAmI.questions.length)} لاعب كورة مع تلميحاتهم وإجاباتهم.`,
    h1: 'أسئلة «من أنا؟» وإجاباتها — تلميحات لاعبين كورة بالعربي',
    title: `أسئلة «من أنا؟» وإجاباتها — ${num(whoAmI.questions.length)} لاعب كورة`,
    description:
      'كل أسئلة لعبة «من أنا؟» في الكويرة مكتوبة بالعربي: اسم اللاعب وتلميحاته المرتبة. مرجع كامل للمقدّم، مع إمكانية استخدامها كبنك أسئلة كورة مع الإجابات.',
    keywords:
      'أسئلة من أنا, تخمين لاعبين, أسئلة كورة مع الإجابات, تلميحات لاعبين, بنك أسئلة كورة, لعبة من أنا, الكويرة',
    lead:
      'الصفحة دي بتجمع كل اللاعبين اللي بيظهروا في لعبة «من أنا؟» مع تلميحاتهم بالترتيب. كل تلميح مكتوب زي ما بيظهر على الشاشة بالظبط، يعني المقدّم يقدر يراجع السؤال قبل الجلسة أو يستخدمها لوحده.',
    sections: [
      {
        title: 'إزاي تستخدم الصفحة دي؟',
        html: `<p>
            اللعبة بتختار لاعب عشوائي في كل مرة، فالتلميحات اللي هنا ممكن متظهرش كلها في
            جلسة واحدة. لو عندك قعدة متكررة وعايز أسئلة جديدة، اقرا التلميحات قبل الجلسة
            واقرأها بصوت عالي بنفسك بدل الشاشة — القواعد واحدة والنقطة بتتسجل بنفس الطريقة.
          </p>
          <p>
            كل لاعب في الصفحة مكتوب بالعربي، والتلميحات مرتبة من الأصعب للأسهل في أغلب
            الحالات. لو بتقدّم لمجموعة خبرة، كفاية أول تلميحين؛ ولو المجموعة جديدة، سيبلهم
            التلميحات كلها. الاسم الصحيح مكتوب كعنوان قبل التلميحات.
          </p>`,
      },
    ],
    faq: [
      {
        q: 'هل دي نفس الأسئلة اللي في اللعبة؟',
        a: 'أيوه، نفس البيانات بالظبط. اللعبة بتقراها من ملفات البيانات وبتعرضها على الشاشة، والصفحة دي بتعرضها كنص.',
      },
      {
        q: 'هل عرض الإجابات بيقلل متعة اللعبة؟',
        a: 'مافيش مشكلة، لأن اللعبة بتختار الأسئلة عشوائيًا وبعدّي آخر ١٠ أسئلة. لو بتستخدم الصفحة كمقدّم، اقرأ التلميح وخلّي الإجابة لنفسك.',
      },
      {
        q: 'ينفع أستخدم التلميحات في ورق مكتوب؟',
        a: 'ينفع تمامًا. التلميحات نصية بالكامل، واللعب بيبقى بنفس القواعد: اللي يجاوب صح ياخد نقطة.',
      },
    ],
    gameHref: './who-am-i',
    gameLabel: 'ابدأ لعبة «من أنا؟»',
    guideHref: './guide-who-am-i',
    perPage: 60,
    entries: whoAmI.questions.map((question, index) => ({
      title: `${index + 1}. ${question.answer.ar} — ${question.answer.en}`,
      html: `<ul>\n${question.clues
        .map((clue) => `            <li>${esc(clue.ar)}</li>`)
        .join('\n')}\n          </ul>`,
    })),
    en:
      'This page lists every "Who Am I?" question from the EL kwayra game in plain text: the player name followed by the ordered clues shown on screen. It is meant as a host reference and as a browsable football clue bank in Arabic.',
  });

  /* — 2. المسار — */
  groups.push({
    slug: 'questions-paths',
    navTitle: 'أسئلة المسار',
    emoji: '🛤️',
    cardDesc: `${num(pathsData.questions.length)} لاعب مع الأندية اللي لعب فيها.`,
    h1: 'أسئلة «المسار» وإجاباتها — أندية ولاعبون',
    title: `أسئلة «المسار» وإجاباتها — ${num(pathsData.questions.length)} لاعب`,
    description:
      'كل مسارات لعبة «المسار» في الكويرة: الأندية اللي لعب فيها كل لاعب والاسم الصحيح. مرجع نصي كامل مع الإجابات لمحبي معرفة انتقالات اللاعبين.',
    keywords:
      'أسئلة المسار, أندية لاعبين, أسئلة كورة مع الإجابات, مسيرة لاعب, بنك أسئلة كورة, لعبة المسار, الكويرة',
    lead:
      'لعبة «المسار» بتعرض أندية لاعب بس من غير اسمه، والفريقين يحاولوا يعرفوا مين هو. هنا كل المسارات مكتوبة بالكامل مع الاسم الصحيح، عشان تراجعها أو تستخدمها في جلسة من غير شاشة.',
    sections: [
      {
        title: 'إزاي تستخدم المسارات؟',
        html: `<p>
            أسماء الأندية مكتوبة زي ما بتظهر على الشاشة (بالإنجليزي)، والاسم الصحيح مكتوب
            قبلها. لو بتقراها بصوت عالي، امشي على الأندية واحدة واحدة وسيب فرصة تخمين بعد
            كل نادي — القاعدة العامة إن أول فريق يوصل للاسم الصح ياخد النقطة.
          </p>
          <p>
            المسارات تعتمد على الذاكرة مش على السرعة، فممكن تستخدمها كتمرين قبل ماتش أو
            كجزء من جلسة طويلة لما التنافس يهدى. في اللعبة بتتقسم الأندية الشهيرة والمغمورة
            عشان الصعوبة تفضل متدرجة.
          </p>`,
      },
    ],
    faq: [
      {
        q: 'ليه أسماء اللاعبين والأندية بالإنجليزي؟',
        a: 'لأن أسماء الأندية الأوروبية بتتكتب أشهر بالإنجليزي، وده بيقلل الالتباس في الترجمة العربي/الإنجليزي بين النسختين.',
      },
      {
        q: 'المسار بيرتب الأندية زمنيًا؟',
        a: 'مش شرط. المسار بيخليك تعرف اللاعب من مجموع الأندية، وترتيب القراءة على الشاشة عشوائي بين المحاولات.',
      },
      {
        q: 'هل الإجابة بتظهر جوه اللعبة؟',
        a: 'أيوه، زرار الكشف بيوريك الاسم على الشاشة، وبعدها المقدّم يدّي النقطة للفريق اللي جاوب صح.',
      },
    ],
    gameHref: './paths',
    gameLabel: 'ابدأ لعبة «المسار»',
    guideHref: './guide-paths',
    perPage: 200,
    entries: pathsData.questions.map((question, index) => ({
      title: `${index + 1}. ${question.answer}`,
      html: `<p>الأندية في المسار: <strong>${esc(question.clubs.join(' ← '))}</strong></p>`,
    })),
    en:
      'Every "The Path" question from EL kwayra: the clubs a player turned out for, with the correct answer. Club names stay in English because that is how the game shows them.',
  });

  /* — 3. ريسك — */
  const riskCategories = risk.categories
    .map((category) => ({
      category,
      questions: risk.questions.filter((question) => question.category === category.id),
    }))
    .filter((group) => group.questions.length > 0);

  groups.push({
    slug: 'questions-risk',
    navTitle: 'أسئلة ريسك',
    emoji: '🎯',
    cardDesc: `${num(risk.questions.length)} سؤال في ${num(riskCategories.length)} فئة.`,
    h1: 'أسئلة «ريسك» وإجاباتها — بنك أسئلة بالفئات والنقاط',
    title: `أسئلة «ريسك» وإجاباتها — ${num(risk.questions.length)} سؤال كورة`,
    description:
      'كل أسئلة لوحة «ريسك» في الكويرة مرتبة بالفئات (كأس العالم، دوري الأبطال، الدوري الإنجليزي، أفريقيا وغيرها) مع إجابة كل سؤال وقيمته بالنقاط.',
    keywords:
      'أسئلة ريسك, أسئلة كورة بالفئات, أسئلة كأس العالم, أسئلة دوري الأبطال, بنك أسئلة كورة مع الإجابات, الكويرة',
    lead:
      'لوحة «ريسك» بتقسم الأسئلة لفئات، وكل فئة فيها قيم نقاط مختلفة. الصفحة دي بتعرض كل فئة لوحدها مع أسئلتها وإجابتها وقيمة كل سؤال، عشان تقدر تختار أسئلة مستوى معين أو تراجع فئة كاملة.',
    sections: [
      {
        title: 'إزاي بتتستخدم في الجلسة؟',
        html: `<p>
            في اللعبة الفريق بيختار الفئة والقيمة قبل ما يشوف السؤال، والقيمة بتحدد النقاط
            اللي ممكن يكسبها أو يخسرها. لو بتنظم جلسة من غير شاشة، اقدر تعمل نفس الحاجة:
            اكتب الفئات على ورقة، وسيب كل فريق يختار فئة وقيمة، وبعدها اقرا السؤال من هنا.
          </p>
          <p>
            الفئات بتغطي مسابقات وفرق ومدربين وأرقام، والقيم بتتدرج من ١٠ لـ٥٠ نقطة. القيمة
            الأعلى مش معناها إن السؤال أصعب دايمًا، لكنها بتزود المخاطرة.
          </p>`,
      },
    ],
    faq: [
      {
        q: 'كام فئة في اللعبة؟',
        a: `اللعبة فيها ${num(risk.categories.length)} فئة، ودي كلها موجودة في الصفحة دي مع الأسئلة اللي فيها.`,
      },
      {
        q: 'إيه معنى القيم ١٠ و٢٠ و٤٠ و٥٠؟',
        a: 'دي قيمة السؤال بالنقاط: الفريق بيختار القيمة قبل ما يقرا السؤال، والنقطة بتتسجل أو بتتخصم حسب إجابة الفريق.',
      },
      {
        q: 'الصفحة بتعرض الإجابة مع السؤال؟',
        a: 'أيوه، كل سؤال جنبه إجابته. لو بتقدّم جلسة، اقرا السؤال بس وسيب الإجابة لنفسك لحد ما الفريقين يجاوبوا.',
      },
    ],
    gameHref: './risk',
    gameLabel: 'ابدأ لعبة «ريسك»',
    guideHref: './guide-risk',
    perPage: 60,
    entries: riskCategories.map((group, index) => ({
      title: `${index + 1}. ${group.category.emoji || '🎯'} ${group.category.title.ar}`,
      html: `          <table class="score-table">
            <thead>
              <tr><th>النقاط</th><th>السؤال</th><th>الإجابة</th></tr>
            </thead>
            <tbody>
${group.questions
  .map(
    (question) => `              <tr>
                <td>${esc(question.value)}</td>
                <td>${esc(question.question.ar)}</td>
                <td><strong>${esc(question.answer.ar)}</strong></td>
              </tr>`
  )
  .join('\n')}
            </tbody>
          </table>`,
    })),
    en:
      'All "Risk" board questions grouped by category, with the answer and point value for each. Categories cover the World Cup, Champions League, Premier League, Africa, clubs, managers and number trivia.',
  });

  /* — 4. ١٠٠ نقطة — */
  groups.push({
    slug: 'questions-one-question',
    navTitle: 'أسئلة 100 نقطة',
    emoji: '💯',
    cardDesc: `${num(oneQuestion.questions.length)} سؤال باختيارات وإجابة صحيحة.`,
    h1: 'أسئلة «١٠٠ نقطة» وإجاباتها — أسئلة اختيار من متعدد',
    title: `أسئلة «١٠٠ نقطة» وإجاباتها — ${num(oneQuestion.questions.length)} سؤال كورة`,
    description:
      'كل أسئلة لعبة «١٠٠ نقطة» في الكويرة: السؤال، الاختيارات الأربعة، والإجابة الصحيحة. بنك أسئلة كورة بالاختيار من متعدد جاهز للمراجعة أو للجلسات.',
    keywords:
      'أسئلة 100 نقطة, أسئلة اختيار من متعدد كورة, أسئلة كورة مع الإجابات, بنك أسئلة كورة, أسئلة رياضية, الكويرة',
    lead:
      '«١٠٠ نقطة» لعبة أسئلة باختيارات: المقدّم يعرض السؤال و٤ اختيارات، وكل فريق يوزّع نقط على الاختيار اللي بيظن إنه صح. هنا كل الأسئلة مع الإجابة الصحيحة، عشان تراجع قبل الجلسة أو تحضّر جلسة من غير شاشة.',
    sections: [
      {
        title: 'إزاي تستخدم الأسئلة؟',
        html: `<p>
            كل سؤال ليه ٤ اختيارات وإجابة واحدة صح، والإجابة مكتوبة تحت الاختيارات في الصفحة
            دي. لو بتقدّم جلسة من الورق، اكتب الاختيارات وسيب كل فريق يوزّع نقط قبل ما تكشف
            الإجابة.
          </p>
          <p>
            الأسئلة بتغطي منتخبات ودوريات ومسابقات قارية وأرقام لاعبين، وبعضها فيه لمسة مصرية
            وعربية. لو المجموعة خبرة، اقفل الاختيارات واقرا السؤال كسؤال مفتوح.
          </p>`,
      },
    ],
    faq: [
      {
        q: 'كام سؤال في اللعبة؟',
        a: `اللعبة فيها حاليًا ${num(oneQuestion.questions.length)} سؤال، واللعبة بتسحب ١٠ أسئلة لكل جلسة.`,
      },
      {
        q: 'النقط بتتوزع إزاي؟',
        a: 'كل سؤال بقيمة ١٠ نقاط، والفريق بيوزّعها على الاختيارات. لو جاوب صح بياخد النقط اللي حطها على الاختيار الصح.',
      },
      {
        q: 'ينفع أستخدمها كاختبار؟',
        a: 'ينفع، الأسئلة مستقلة عن بعضها ومكتوبة بالعربي، فتقدر تستخدمها كاختبار قصير أو كتدريب قبل ماتش.',
      },
    ],
    gameHref: './one-question',
    gameLabel: 'ابدأ لعبة «١٠٠ نقطة»',
    guideHref: './guide-one-question',
    perPage: 60,
    entries: oneQuestion.questions.map((question, index) => {
      const correct = question.options[question.correct];
      const items = question.options
        .map((option, optionIndex) =>
          optionIndex === question.correct
            ? `              <li><strong>${esc(option.ar)} ✔</strong></li>`
            : `              <li>${esc(option.ar)}</li>`
        )
        .join('\n');

      return {
        title: `${index + 1}. ${question.question.ar}`,
        html: `<ul>\n${items}\n            </ul>\n            <p>الإجابة الصحيحة: <strong>${esc(correct.ar)}</strong></p>`,
      };
    }),
    en:
      'Every "100 Points" multiple-choice question with its options and the correct answer. Used as a study list for hosts and as a browsable Arabic football quiz bank.',
  });

  /* — 5. توب 3 — */
  groups.push({
    slug: 'questions-top-three',
    navTitle: 'أسئلة توب 3',
    emoji: '🥉',
    cardDesc: `${num(topThree.questions.length)} سؤال ترتيب وإحصاءات.`,
    h1: 'أسئلة «توب 3» وإجاباتها — ترتيب وإحصاءات كورة',
    title: `أسئلة «توب 3» وإجاباتها — ${num(topThree.questions.length)} سؤال إحصاءات`,
    description:
      'كل أسئلة لعبة «توب 3» في الكويرة: السؤال، تسع أسماء مع أرقامهم، والتلاتة الصح. بنك أسئلة إحصاءات كورة بالعربي مع الإجابات.',
    keywords:
      'أسئلة توب 3, أسئلة إحصاءات كورة, أسئلة كورة مع الإجابات, توب ليدرز, بنك أسئلة كورة, الكويرة',
    lead:
      'لعبة «توب 3» بتعرض ٩ أسماء وأرقام، والفريقين يختاروا التلاتة اللي على القمة. هنا كل سؤال مع جدول الأرقام والتلات إجابات الصح، عشان تقدر تراجعها بسرعة أو تستخدمها في جلسة.',
    sections: [
      {
        title: 'إزاي تستخدم الجداول؟',
        html: `<p>
            كل سؤال معاه جدول فيه الأسماء وأرقامهم (أهداف، بطولات، مشاركات دولية حسب السؤال).
            الإجابات الصح معلّمة بعلامة ✔، والأرقام مكتوبة عشان تقدر تشرح سبب الترتيب لو
            محصلش خلاف.
          </p>
          <p>
            بعض الأسئلة بتبقى قريبة جدًا في الأرقام، ودي بتبقى أحلى لحظة نقاش في اللعبة. لو
            المجموعة مش متابعة، اقفل الأرقام واقرا الأسماء بس.
          </p>`,
      },
    ],
    faq: [
      {
        q: 'الأرقام دي محدّثة لحد إمتى؟',
        a: 'البيانات بتحدّث باستمرار من مصادر عامة موثوقة، وبيتم إضافة أسئلة جديدة كل فترة.',
      },
      {
        q: 'ليه ٩ أسماء مش ٣ بس؟',
        a: 'الـ٩ أسماء بتخلي التخمين صعب وممتع: مفيش إجابة واضحة من أول نظرة، ولازم الفريقين يرتبوا بنفسهم.',
      },
      {
        q: 'هل الأرقام بتتضمن المواسم الجارية؟',
        a: 'معظم الأسئلة بتعتمد على أرقام تاريخية أو مواسم مكتملة عشان الإجابة تفضل ثابتة، وبعض الأسئلة بتتحدّث لما الموسم يخلص.',
      },
    ],
    gameHref: './top-three',
    gameLabel: 'ابدأ لعبة «توب 3»',
    guideHref: './guide-top-three',
    perPage: 55,
    entries: topThree.questions.map((question, index) => {
      const rows = question.players
        .map((player, playerIndex) => {
          const isTop = question.top.includes(playerIndex);
          const name = isTop ? `<strong>${esc(player.name)} ✔</strong>` : esc(player.name);
          return `              <tr><td>${name}</td><td>${esc(player.stat)}</td></tr>`;
        })
        .join('\n');

      const answers = question.top.map((playerIndex) => question.players[playerIndex].name).join('، ');

      return {
        title: `${index + 1}. ${question.question.ar}`,
        html: `            <table class="score-table">
              <thead>
                <tr><th>الاسم</th><th>${esc(question.unit.ar)}</th></tr>
              </thead>
              <tbody>
${rows}
              </tbody>
            </table>
            <p>التلاتة الصح: <strong>${esc(answers)}</strong></p>`,
      };
    }),
    en:
      'Every "Top 3" question: nine players with their numbers and the three correct answers. A browsable Arabic football statistics bank with answers.',
  });

  /* — 6. بنك — */
  groups.push({
    slug: 'questions-bank',
    navTitle: 'أسئلة بنك',
    emoji: '🏦',
    cardDesc: `${num(bank.questions.length)} سؤال كورة مع الإجابات.`,
    h1: 'أسئلة «بنك» وإجاباتها — بنك أسئلة كورة كبير',
    title: `أسئلة «بنك» وإجاباتها — ${num(bank.questions.length)} سؤال كورة`,
    description:
      'كل أسئلة لعبة «بنك» في الكويرة: أسئلة عن أبطال الدوريات والمواسم والبطولات مع إجابة كل سؤال. بنك أسئلة كورة بالعربي مناسب للمراجعة وللجلسات.',
    keywords:
      'أسئلة بنك, أسئلة أبطال الدوريات, أسئلة كورة مع الإجابات, بنك أسئلة كورة, أسئلة رياضية بالعربي, الكويرة',
    lead:
      'لعبة «بنك» بتعتمد على أسئلة سريعة عن أبطال المواسم والبطولات، وكل إجابة صح بتضاعف الرصيد. الصفحة دي بتجمع الأسئلة كلها مع إجاباتها بالعربي عشان تراجعها أو تستخدمها كبنك أسئلة كبير.',
    sections: [
      {
        title: 'إزاي تستخدم البنك؟',
        html: `<p>
            الأسئلة هنا مركّزة على أبطال الدوريات والبطولات في مواسم مختلفة. لو بتقدّم جلسة
            من غير شاشة، اقرا السؤال وسيب الفريقين يجاوبوا، وبعدها ادّي النقطة وبسّط الرصيد
            زي ما اللعبة بتعمل.
          </p>
          <p>
            الصفحة مقسّمة على أجزاء عشان تفضل سريعة في التحميل. كل جزء فيه مجموعة أسئلة
            متتالية، والروابط بين الأجزاء موجودة تحت بعضها.
          </p>`,
      },
    ],
    faq: [
      {
        q: 'كام سؤال في اللعبة؟',
        a: `البنك فيه حاليًا ${num(bank.questions.length)} سؤال، واللعبة بتسحب جزء منهم في كل جلسة.`,
      },
      {
        q: 'ليه الصفحة مقسّمة أجزاء؟',
        a: 'عشان تحمّل بسرعة وتفضل مريحة في القراءة. كل جزء صفحة مستقلة، والأجزاء متربطة ببعضها.',
      },
      {
        q: 'الأسئلة نفسها بتتكرر؟',
        a: 'اللعبة بتستبعد الأسئلة اللي ظهرت قريب عشان التكرار يبقى قليل جوه الجلسة الواحدة.',
      },
    ],
    gameHref: './bank',
    gameLabel: 'ابدأ لعبة «بنك»',
    guideHref: './guide-bank',
    perPage: 250,
    entries: bank.questions.map((question, index) => ({
      title: `${index + 1}. ${question.question.ar}`,
      html: `<p>الإجابة: <strong>${esc(question.answer.ar)}</strong></p>`,
    })),
    en:
      'Every "Bank" question with its answer: league and cup winners by season. A large Arabic football quiz bank for hosts, split across several pages to stay fast.',
  });

  /* — 7. إحصائيات اللاعبين (الكروت) — */
  const cardRows = cards.players
    .map(
      (player) => `              <tr>
                <td>${esc(player.name.ar)}</td>
                <td>${esc(player.goals)}</td>
                <td>${esc(player.assists)}</td>
                <td>${esc(player.trophies)}</td>
                <td>${esc(player.caps)}</td>
                <td>${esc(player.seasons)}</td>
              </tr>`
    )
    .join('\n');

  groups.push({
    slug: 'players-cards',
    navTitle: 'إحصائيات اللاعبين',
    emoji: '🃏',
    cardDesc: `أهداف وبطولات ومشاركات ${num(cards.players.length)} لاعب.`,
    h1: 'إحصائيات لاعبين كورة — أهداف وبطولات ومشاركات دولية',
    title: `إحصائيات ${num(cards.players.length)} لاعب كورة — أهداف وبطولات ومشاركات`,
    description:
      'جدول إحصائيات لاعبين كورة بالعربي: الأهداف، التمريرات الحاسمة، البطولات، المشاركات الدولية، وعدد المواسم. نفس الأرقام المستخدمة في لعبة «الكروت» في الكويرة.',
    keywords:
      'إحصائيات لاعبين كورة, أهداف اللاعبين, بطولات اللاعبين, مشاركات دولية, أسئلة الكروت, كورة بالعربي, الكويرة',
    lead:
      'لعبة «الكروت» بتقارن أرقام اللاعبين، والفريق بيحاول يتخلّص من كروته قبل التاني. الأرقام اللي في الجدول ده هي نفس الأرقام اللي بتظهر على الكروت، ومكتوبة كمرجع عشان تراجعها أو تعمل جلسة من غير شاشة.',
    sections: [
      {
        title: 'الأرقام دي بتعني إيه؟',
        html: `<p>
            الأهداف والتمريرات الحاسمة أرقام إجمالية في المسيرة، والبطولات هي عدد الألقاب
            الرسمية، والمشاركات الدولية هي عدد مباريات المنتخب، وعدد المواسم هو طول المسيرة
            التقريبي. الأرقام بتتحدّث مع الوقت مع استمرار اللاعبين.
          </p>
          <p>
            لو بتستخدم الجدول في لعبة من غير شاشة، اقفل عمود الأرقام واقرا اسمين بس، وسيب
            الفريقين يخمّنوا مين الأعلى في البطولة اللي اختاروها.
          </p>`,
      },
    ],
    faq: [
      {
        q: 'كام لاعب في اللعبة؟',
        a: `اللعبة فيها حاليًا ${num(cards.players.length)} لاعب من مدارس ودوريات مختلفة.`,
      },
      {
        q: 'الأرقام محدّثة لحد إمتى؟',
        a: 'الأرقام بتتجمّع من مصادر عامة موثوقة وبتتحدّث مع المواسم الجديدة.',
      },
      {
        q: 'ليه بعض الأرقام بصفر؟',
        a: 'لأن بعض اللاعبين (زي حراس المرمى) ماسجّلوش أهداف أو تمريرات حاسمة، والرقم الحقيقي بيفضل صفر.',
      },
    ],
    gameHref: './cards',
    gameLabel: 'ابدأ لعبة «الكروت»',
    guideHref: './guide-cards',
    perPage: 1,
    single: true,
    entries: [
      {
        title: 'جدول إحصائيات اللاعبين',
        html: `          <table class="score-table">
            <thead>
              <tr>
                <th>اللاعب</th><th>أهداف</th><th>تمريرات</th><th>بطولات</th><th>مباريات دولية</th><th>مواسم</th>
              </tr>
            </thead>
            <tbody>
${cardRows}
            </tbody>
          </table>`,
      },
    ],
    en:
      'A reference table of player statistics used by the Cards game: goals, assists, trophies, international caps and seasons, with Arabic player names.',
  });

  /* — 8. تشكيلات الماتشات — */
  const competitionNames = new Map(lineups.competitions.map((competition) => [competition.id, competition.ar]));

  function lineupList(lineup) {
    return `            <ol>
${lineup
  .map((player) => `              <li><strong>${esc(player.pos)}</strong> — ${esc(player.ar || player.en)}</li>`)
  .join('\n')}
            </ol>`;
  }

  groups.push({
    slug: 'lineups-matches',
    navTitle: 'تشكيلات الماتشات',
    emoji: '👥',
    cardDesc: `${num(lineups.matches.length)} ماتش مع التشكيلة الأساسية كاملة.`,
    h1: 'تشكيلات الماتشات — اللاعبون الأساسيون في نهائيات ومواجهات كبيرة',
    title: `تشكيلات ${num(lineups.matches.length)} ماتش كورة — اللاعبون الأساسيون`,
    description:
      'تشكيلات مباريات كورة كاملة بالعربي: الفريقين، السنة، النتيجة، والتشكيلة الأساسية لكل فريق. نفس البيانات المستخدمة في لعبة «تشكيلات المباريات» في الكويرة.',
    keywords:
      'تشكيلات مباريات, التشكيل الأساسي, تشكيل نهائي كأس العالم, تشكيلات نهائي دوري الأبطال, الكويرة, كورة بالعربي',
    lead:
      'لعبة «تشكيلات المباريات» بتعرض الفريقين والسنة والنتيجة، والفريقين يحاولوا يفتكروا التشكيلة الأساسية. الصفحة دي بتجمع كل الماتشات بالتشكيلات الكاملة، عشان تراجعها قبل الجلسة أو تستخدمها كمرجع.',
    sections: [
      {
        title: 'إزاي تقرا التشكيل؟',
        html: `<p>
            كل ماتش مكتوب عنوانه بالفريقين والسنة، وتحته المعلومة الأساسية: المسابقة، النتيجة،
            ومين كسب، ولو الماتش اتحسم بوقت إضافي أو بركلات ترجيح. بعدها التشكيلة الأساسية
            للفريقين، وكل لاعب مكتوب جنبه مركزه.
          </p>
          <p>
            الصفحة مقسّمة أجزاء عشان تفضل سريعة. اختبر نفسك بمحاولة تفتكر ٣ أو ٤ أسماء قبل ما
            تحتاج تقرا التشكيلة، وده اللي بيخلي اللعبة ممتعة.
          </p>`,
      },
    ],
    faq: [
      {
        q: 'كام ماتش في اللعبة؟',
        a: `اللعبة فيها حاليًا ${num(lineups.matches.length)} ماتش من مسابقات مختلفة، وبتتحدّث باستمرار.`,
      },
      {
        q: 'التشكيلات الأساسية بس؟',
        a: 'أيوه، الصفحة بتعرض التشكيلة الأساسية (الـ11 لاعب اللي بدأوا)، ومبتشملش البدلاء.',
      },
      {
        q: 'المعلومات دي من فين؟',
        a: 'التشكيلات والنتائج بتتجمّع من مصادر عامة موثوقة وبتتراجع قبل الإضافة، وكل ماتش مربوط بمصدره في البيانات.',
      },
    ],
    gameHref: './lineups',
    gameLabel: 'ابدأ لعبة «تشكيلات المباريات»',
    guideHref: './guide-lineups',
    perPage: 30,
    entries: lineups.matches.map((match, index) => {
      const competition = competitionNames.get(match.competition) || match.competition;
      const winner = match.winner === 'home' ? match.home.ar : match.away.ar;
      const extras = [];
      if (match.decidedBy === 'penalties') extras.push(`ركلات ترجيح ${esc(match.shootout || '')}`.trim());
      else if (match.decidedBy === 'extra-time') extras.push('بعد وقت إضافي');

      return {
        title: `${index + 1}. ${match.home.ar} × ${match.away.ar} — ${match.year}`,
        html: `            <p>
              <strong>${esc(competition)}</strong> — ${match.year}، النتيجة <strong>${esc(match.score)}</strong>،
              والفايز ${esc(winner)}${extras.length ? ` (${extras.join(' — ')})` : ''}.
            </p>
            <h4>التشكيلة الأساسية — ${esc(match.home.ar)}</h4>
${lineupList(match.homeLineup)}
            <h4>التشكيلة الأساسية — ${esc(match.away.ar)}</h4>
${lineupList(match.awayLineup)}`,
      };
    }),
    en:
      'Starting line-ups for every match used by the Match Lineups game: teams, year, result and the eleven starters for each side, with positions.',
  });

  return groups;
}

/** بيقسّم عناصر القسم على صفحات. */
function splitEntries(entries, perPage, single) {
  if (single) return [entries];

  const chunks = [];
  for (let index = 0; index < entries.length; index += perPage) {
    chunks.push(entries.slice(index, index + perPage));
  }
  return chunks;
}

/** بيبني وصف كل الصفحات (بدون كتابة أي ملف). */
export async function planQuestionPages() {
  const groups = await buildGroups();
  const files = [];
  const planned = [];

  for (const group of groups) {
    const chunks = splitEntries(group.entries, group.perPage, group.single);
    const groupPages = [];

    chunks.forEach((entries, chunkIndex) => {
      const isFirst = chunkIndex === 0;
      const slug = isFirst ? group.slug : `${group.slug}-${chunkIndex + 1}`;
      const file = `${slug}.html`;
      const partLabel = chunks.length > 1 ? ` (الجزء ${chunkIndex + 1} من ${chunks.length})` : '';

      groupPages.push({
        slug,
        file,
        title: `${group.title}${partLabel}`,
        h1: `${group.h1}${partLabel}`,
        description: isFirst
          ? group.description
          : `${group.description} — الجزء ${chunkIndex + 1} من ${chunks.length}.`,
        isFirst,
        finalIndex: chunkIndex,
      });
      files.push(file);
    });

    planned.push({ group, pages: groupPages, chunks });
  }

  files.unshift('questions.html');
  return { planned, files };
}

/** بيكتب صفحات بنك الأسئلة في مجلد app. */
export async function buildQuestionPages() {
  const { planned, files } = await planQuestionPages();
  const written = [];

  const hubGroupsHtml = planned
    .map(({ group, pages }) => {
      const href = `./${pages[0].slug}`;
      const desc = pages.length > 1 ? `${group.cardDesc} (${pages.length} أجزاء)` : group.cardDesc;
      return guideCard(href, group.emoji, group.navTitle, desc);
    })
    .join('\n');

  // الأقسام اللي ليها أكتر من جزء: بيلزمها روابط لكل جزء
  const multipart = planned.filter(({ pages }) => pages.length > 1);
  const multipartHtml = multipart
    .map(
      ({ group, pages }) => `        <h3>${group.emoji} ${esc(group.navTitle)}</h3>
        <div class="more-guides-links">
${pages
  .map((page, index) => `          <a href="./${page.slug}">الجزء ${index + 1}</a>`)
  .join('\n')}
        </div>`
    )
    .join('\n');

  const hubBody = `${EXPLAINER}
        <h2>بنك الأسئلة إيه؟</h2>
        <p>
          بنك الأسئلة هو النسخة النصية من كل الأسئلة اللي في ألعاب الكويرة. الألعاب بتعرض
          الأسئلة على الشاشة واحد في كل مرة وبتختارها عشوائيًا، وده ممتاز وقت اللعب لكن
          مش مفيد لما تكون عايز تراجع أو تبحث أو تحضّر جلسة من غير إنترنت.
        </p>
        <p>
          عشان كده كل الأسئلة والتلميحات والإجابات اتجمعت هنا في صفحات ثابتة. تقدر تدور
          على لاعب معيّن، أو تراجع فئة كاملة قبل ماتش، أو تأكد إجابة حسّيت إنها غلط وتبعتلنا
          التصحيح.
        </p>

        <h2>أقسام بنك الأسئلة</h2>
        <div class="guide-grid">
${hubGroupsHtml}
        </div>
${
  multipartHtml
    ? `
        <h2>الأقسام اللي ليها أكتر من جزء</h2>
${multipartHtml}
`
    : ''
}
        <h2>إزاي تستخدم بنك الأسئلة؟</h2>
        <ul>
          <li><strong>كمقدّم:</strong> راجع فئة كاملة قبل الجلسة عشان تعرف مستوى الأسئلة وتختار اللي يناسب مجموعتك.</li>
          <li><strong>لجلسة من غير شاشة:</strong> اقرا السؤال بصوت عالي وسيب الإجابة لنفسك، والفريقين يجاوبوا بنفس قواعد اللعبة.</li>
          <li><strong>للتحقق:</strong> لو اتخانقتوا على إجابة، افتح القسم بتاع اللعبة وشوف الإجابة المسجّلة، وابعتلنا لو فيها معلومة محتاجة تصحيح.</li>
          <li><strong>للتحضير:</strong> اعمل جلسة مخصصة بأسئلة من أكتر من لعبة بنفس النظام والنقط.</li>
        </ul>

${faqBlock([
  {
    q: 'هل الصفحة دي بديل عن الألعاب؟',
    a: 'لأ، الألعاب هي التجربة الأساسية: بتختار أسئلة عشوائية وبتسجّل النقط وبتعرض التلميحات واحد ورا التاني. الصفحة دي مرجع نصي للمراجعة والبحث والتحضير.',
  },
  {
    q: 'كام سؤال في بنك الأسئلة؟',
    a: `حاليًا فيه أكتر من ${num(
      planned.reduce((total, { group }) => total + group.entries.length, 0)
    )} عنصر بين أسئلة وتلميحات وتشكيلات وإحصائيات لاعبين، والعدد بيزيد باستمرار.`,
  },
  {
    q: 'لقيت إجابة غلط، أعمل إيه؟',
    a: 'ابعتلنا على صفحة <a href="./contact">تواصل معنا</a> واذكر اللعبة والسؤال والتصحيح المقترح، وهنراجعها من مصادر موثوقة ونعدّلها.',
  },
  {
    q: 'ليه الأسماء مكتوبة بالإنجليزي في بعض الصفحات؟',
    a: 'أسماء الأندية واللاعبين الأجانب بتتكتب زي ما بتظهر في اللعبة نفسها، عشان تفضل متطابقة بين النسخة العربية والإنجليزية.',
  },
])}

        <div class="cta">
          <p>جاهز تلعب؟ اختار لعبة وابدأ الجلسة.</p>
          <a class="cta-btn" href="./">افتح الألعاب</a>
        </div>

        <nav class="more-guides" aria-label="صفحات مهمة">
          <h2>اقرأ كمان</h2>
          <div class="more-guides-links">
            <a href="./guides">📚 دليل الألعاب</a>
            <a href="./articles">📝 المقالات</a>
            <a href="./about">ℹ️ عن الموقع</a>
            <a href="./contact">✉️ تواصل معنا</a>
          </div>
        </nav>

        <section class="en" lang="en" dir="ltr">
          <h2>EL kwayra question bank</h2>
          <p>
            The question bank is the plain-text version of every question used in the
            EL kwayra games: clue sets, club paths, category boards, multiple-choice
            quizzes, statistics rankings, league and cup winners, player stat sheets
            and full starting line-ups. It exists so that hosts can review questions
            before a session, prepare an offline game, or verify an answer without
            opening the app.
          </p>
        </section>`;

  await writeFile(
    path.join(appDir, 'questions.html'),
    renderPage({
      slug: 'questions',
      title: 'بنك أسئلة الكورة — كل أسئلة ألعاب الكويرة وإجاباتها',
      description:
        'بنك أسئلة كورة بالعربي من ألعاب الكويرة: تلميحات لاعبين، مسارات أندية، أسئلة بالفئات، اختيار من متعدد، إحصاءات، وتشكيلات مباريات — كلها مع الإجابات.',
      keywords:
        'بنك أسئلة كورة, أسئلة كورة مع الإجابات, أسئلة رياضية, تلميحات لاعبين, تشكيلات مباريات, الكويرة',
      kicker: '🗂️ بنك الأسئلة',
      h1: 'بنك أسئلة الكورة — كل أسئلة ألعاب الكويرة وإجاباتها',
      lead:
        'كل الأسئلة اللي بتظهر جوه ألعاب الكويرة، مكتوبة بالعربي ومعاها الإجابات. اتصفح القسم اللي تحبه: تلميحات لاعبين، مسارات أندية، أسئلة فئات، اختيار من متعدد، إحصاءات، وتشكيلات مباريات كاملة.',
      breadcrumbTail: 'بنك الأسئلة',
      body: hubBody,
    }),
    'utf8'
  );

  for (const { group, pages, chunks } of planned) {
    pages.forEach((page, chunkIndex) => {
      const entries = chunks[chunkIndex];

      const parts = [];

      if (page.isFirst) {
        parts.push(EXPLAINER);
        parts.push(`        <h2>${esc(group.sections[0].title)}</h2>`);
        parts.push(group.sections[0].html);
        parts.push(`        <h2>${esc(group.entries.length > 1 ? 'القائمة الكاملة' : 'البيانات')}</h2>`);
      } else {
        parts.push(EXPLAINER);
        parts.push(
          `        <div class="note">
          <span class="note-title">الجزء ${chunkIndex + 1} من ${pages.length}</span>
          <p>
            ده الجزء ${chunkIndex + 1} من قائمة «${esc(group.navTitle)}». تقدر تتنقل بين
            الأجزاء من الروابط تحت، أو ترجع لـ<a href="./${group.slug}">الجزء الأول</a>.
          </p>
        </div>`
        );
      }

      parts.push(
        entries
          .map(
            (entry) => `        <h3>${esc(entry.title)}</h3>
${entry.html}`
          )
          .join('\n')
      );

      // روابط التنقل بين الأجزاء
      if (pages.length > 1) {
        const navLinks = pages
          .map((groupPage, index) =>
            index === chunkIndex
              ? `          <a aria-current="page" href="./${groupPage.slug}">الجزء ${index + 1}</a>`
              : `          <a href="./${groupPage.slug}">الجزء ${index + 1}</a>`
          )
          .join('\n');

        parts.push(`        <nav class="more-guides" aria-label="أجزاء الصفحة">
          <h2>أجزاء «${esc(group.navTitle)}»</h2>
          <div class="more-guides-links">
${navLinks}
          </div>
        </nav>`);
      }

      parts.push(faqBlock(group.faq));

      parts.push(`        <div class="cta">
          <p>القائمة واضحة؟ يلا نلعب بالإجابات مستخبية.</p>
          <a class="cta-btn" href="${group.gameHref}">${esc(group.gameLabel)}</a>
        </div>`);

      parts.push(`        <nav class="more-guides" aria-label="صفحات مرتبطة">
          <h2>اقرأ كمان</h2>
          <div class="more-guides-links">
            <a href="./${group.guideHref.replace('./', '')}">📘 دليل «${esc(group.navTitle.replace('أسئلة ', ''))}»</a>
            <a href="./questions">🗂️ كل بنك الأسئلة</a>
            <a href="./${group.slug}">🔁 من الأول</a>
          </div>
        </nav>`);

      parts.push(`        <section class="en" lang="en" dir="ltr">
          <h2>${esc(group.navTitle)} — English summary</h2>
          <p>${group.en}</p>
        </section>`);

      const body = parts.filter(Boolean).join('\n\n');

      const html = renderPage({
        slug: page.slug,
        title: page.title,
        description: page.description,
        keywords: group.keywords,
        kicker: `${group.emoji} ${esc(group.navTitle)}`,
        h1: page.h1,
        lead: page.isFirst ? group.lead : group.lead,
        breadcrumbTail: group.navTitle,
        body,
      });

      written.push([page.file, html]);
    });
  }

  for (const [file, html] of written) {
    await writeFile(path.join(appDir, file), html, 'utf8');
  }

  console.log(`✔ صفحات بنك الأسئلة — ${files.length} صفحة`);
  for (const file of files) console.log(`  · https://elkwayra.com/${file.replace(/\.html$/, '')}`);

  return files;
}

/** قائمة ملفات الصفحات المولّدة — بتستخدمها إعدادات Vite. */
export async function listQuestionPageFiles() {
  const { files } = await planQuestionPages();
  return files;
}

const isMain = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMain) {
  buildQuestionPages().catch((error) => {
    console.error('✖ فشل توليد صفحات بنك الأسئلة:', error.message);
    process.exit(1);
  });
}
