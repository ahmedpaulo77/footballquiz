import { useState } from 'react';
import { getUi } from '../lib/i18n.js';
import { getQuizIndex } from '../lib/quizIndex.js';
import { SITE_PAGES, DEVELOPER_PORTFOLIO, quizHref } from '../lib/sitePages.js';
import { loadLang, loadTheme, saveLang, saveTheme } from '../lib/storage.js';

/** لون كل لعبة */
const QUIZ_COLORS = {
  'who-am-i': { from: 'rgba(139,92,246,0.22)', to: 'rgba(109,40,217,0.08)' },
  paths: { from: 'rgba(34,211,238,0.22)', to: 'rgba(8,145,178,0.08)' },
  risk: { from: 'rgba(251,191,36,0.22)', to: 'rgba(217,159,0,0.08)' },
  'one-question': { from: 'rgba(52,211,153,0.22)', to: 'rgba(4,120,87,0.08)' },
  'top-three': { from: 'rgba(251,113,133,0.22)', to: 'rgba(190,18,60,0.08)' },
  lineups: { from: 'rgba(139,92,246,0.22)', to: 'rgba(34,211,238,0.08)' },
  cards: { from: 'rgba(251,146,60,0.22)', to: 'rgba(234,88,12,0.08)' },
  bank: { from: 'rgba(56,189,248,0.22)', to: 'rgba(2,132,199,0.08)' },
};

export default function HomePage() {
  const [lang, setLang] = useState(() => loadLang());
  const [theme, setTheme] = useState(() => loadTheme());

  const ui = getUi(lang);
  const home = ui.home;
  const quizzes = getQuizIndex(lang);
  const isAr = lang === 'ar';

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    saveTheme(next);
    document.documentElement.dataset.theme = next;
  }

  function toggleLang() {
    const next = isAr ? 'en' : 'ar';
    setLang(next);
    saveLang(next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  }

  return (
    <div className="app home-page" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="field-decor" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <div className="brand-text">
            <h1>{ui.brand}</h1>
          </div>
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className="lang-btn"
            onClick={toggleLang}
            aria-label={ui.langAria}
          >
            {ui.langButton}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? ui.themeToLight : ui.themeToDark}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path
                  d="M12 17a5 5 0 100-10 5 5 0 000 10zm0 3v2m0-22v2M4.2 4.2l1.4 1.4m12.8 12.8l1.4 1.4M2 12h2m18 0h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"
                  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M21 13.2A9 9 0 1110.8 3a7 7 0 1010.2 10.2z" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <section className="home-hero">
        <div className="home-hero-ball" aria-hidden="true">⚽</div>
        <h2 className="home-hero-title">{home.heroTitle}</h2>
        <p className="home-hero-sub">{home.heroSub}</p>
      </section>

      <main>
        <h2 className="home-section-title">{home.gamesTitle}</h2>
        <div className="home-grid">
          {quizzes.map((quiz) => {
            const color = QUIZ_COLORS[quiz.id] ?? QUIZ_COLORS['who-am-i'];
            const desc = home.descriptions[quiz.id] ?? '';
            const url = quizHref(quiz.id);

            return (
              <a
                key={quiz.id}
                href={url === './' ? './who-am-i' : url}
                className="home-card"
                style={{
                  '--card-from': color.from,
                  '--card-to': color.to,
                }}
              >
                <div className="home-card-emoji" aria-hidden="true">
                  {quiz.emoji}
                </div>
                <div className="home-card-body">
                  <h3 className="home-card-title">{quiz.title}</h3>
                  <p className="home-card-desc">{desc}</p>
                </div>
                <div className="home-card-arrow" aria-hidden="true">
                  {isAr ? '←' : '→'}
                </div>
              </a>
            );
          })}
        </div>

        <section className="home-updates" aria-label={home.updatesAria}>
          <span className="home-updates-icon" aria-hidden="true">✨</span>
          <div>
            <strong>{home.updatesTitle}</strong>
            <p>{home.updatesBody}</p>
          </div>
        </section>

        <section className="home-guides">
          <h2 className="home-section-title">{home.guidesTitle}</h2>
          <p className="home-guides-lead">{home.guidesLead}</p>
          <div className="home-guide-links">
            {quizzes.map((quiz) => (
              <a
                key={quiz.id}
                href={`./guide-${quiz.id}`}
                className="home-guide-link"
              >
                <span aria-hidden="true">{quiz.emoji}</span>
                {quiz.title}
              </a>
            ))}
          </div>
          <a className="home-guide-all" href="./guides">
            {home.guidesAll}
          </a>
        </section>

        <section className="home-howto">
          <h2 className="home-section-title">{home.howtoTitle}</h2>
          <div className="home-howto-steps">
            {home.steps.map((step) => (
              <div key={step.num} className="home-step">
                <span className="home-step-num">{step.num}</span>
                <div>
                  <b>{step.title}</b>
                  <p>{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>{ui.footerTitle}</p>
        <nav className="site-footer-links" aria-label={ui.siteLinksAria}>
          {SITE_PAGES.map((page) => (
            <a key={page.href} href={page.href} className="site-footer-link">
              {page[lang]}
            </a>
          ))}
        </nav>
        <p className="site-footer-portfolio">
          <a
            href={DEVELOPER_PORTFOLIO.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
              <path
                d="M14 4h6v6M20 4l-8 8M18 14v4a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {DEVELOPER_PORTFOLIO[lang]}
          </a>
        </p>
      </footer>
    </div>
  );
}
