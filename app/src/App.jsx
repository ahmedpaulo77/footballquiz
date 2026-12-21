import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import QuizSwitcher from './components/QuizSwitcher.jsx';
import HowToPlay from './components/HowToPlay.jsx';
import HintInfo from './components/HintInfo.jsx';
import TeamSetup from './components/TeamSetup.jsx';
import { DEVELOPER_PORTFOLIO, SITE_PAGES } from './lib/sitePages.js';
import { prepareQuiz } from './lib/quizzes.js';
import { getQuizIndex } from './lib/quizIndex.js';
import { getUi } from './lib/i18n.js';
import { addTeamPoints, resolveTeamNames } from './lib/teams.js';
import { pointsForMatch } from './lib/lineups.js';
import {
  cleanupLegacyStorage,
  hasSeenHelp,
  hasTeamSetup,
  loadLang,
  loadScores,
  loadTeamNames,
  loadTheme,
  markHelpSeen,
  markTeamSetupSeen,
  saveLang,
  saveScores,
  saveTeamNames,
  saveTheme,
} from './lib/storage.js';

/**
 * غلاف مشترك لكل صفحات الألعاب.
 * كل entry بيمرّر Game + rawQuiz بتاع لعبته بس — من غير ما كل الألعاب تتجمّع مع بعض.
 */
export default function App({ Game, rawQuiz }) {
  const [lang, setLang] = useState(() => loadLang());
  const [theme, setTheme] = useState(() => loadTheme());
  const [teams, setTeams] = useState(() => loadTeamNames());
  const [scores, setScores] = useState(() => loadScores());
  const [lineupAwards, setLineupAwards] = useState({});
  const [matchDirty, setMatchDirty] = useState(false);
  const [modal, setModal] = useState(() => {
    if (!hasSeenHelp()) return 'help';
    if (!hasTeamSetup()) return 'teams';
    return null;
  });

  const ui = getUi(lang);
  const teamNames = resolveTeamNames(teams, lang);
  const quizzes = getQuizIndex(lang);
  const quiz = useMemo(() => prepareQuiz(rawQuiz, lang), [rawQuiz, lang]);
  const tip = ui.tips[quiz.kind] ?? ui.tips.clues;

  const gameInProgress =
    matchDirty ||
    scores.some((s) => s > 0) ||
    Object.keys(lineupAwards).length > 0;

  useEffect(() => {
    cleanupLegacyStorage();
  }, []);

  useEffect(() => {
    saveScores(scores);
  }, [scores]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = ui.dir;
    document.title = `${quiz.title} — ${ui.brand}`;
    saveLang(lang);
  }, [lang, ui.brand, ui.dir, quiz.title]);

  const toggleLang = useCallback(() => {
    setLang((current) => (current === 'ar' ? 'en' : 'ar'));
  }, []);

  const addPoints = useCallback((teamIndex, delta) => {
    setScores((current) => addTeamPoints(current, teamIndex, delta));
  }, []);

  function awardLineup(match, teamIndex) {
    if (!match || lineupAwards[match.id]) return;
    const points = pointsForMatch(match);
    setLineupAwards((current) => ({
      ...current,
      [match.id]: { team: teamIndex, points },
    }));
    addPoints(teamIndex, points);
  }

  function undoLineupAward(matchId) {
    const award = lineupAwards[matchId];
    if (!award) return;
    addPoints(award.team, -award.points);
    setLineupAwards((current) => {
      const next = { ...current };
      delete next[matchId];
      return next;
    });
  }

  function saveTeams(nextNames) {
    const resolved = resolveTeamNames(nextNames, lang);
    setTeams(resolved);
    saveTeamNames(resolved);
    markTeamSetupSeen();
    setModal(null);
  }

  function resetScores() {
    setScores([0, 0]);
    setLineupAwards({});
  }

  function requestResetScores() {
    if (typeof window !== 'undefined' && window.confirm(ui.teams.resetConfirm)) {
      resetScores();
    }
  }

  function closeHelp() {
    markHelpSeen();
    setModal(hasTeamSetup() ? null : 'teams');
  }

  function closeTeams() {
    markTeamSetupSeen();
    setModal(null);
  }

  function openHint(kind) {
    setModal(kind === 'path' ? 'pathHint' : 'hint');
  }

  return (
    <div className="app">
      <div className="field-decor" aria-hidden="true" />

      <Header
        theme={theme}
        title={ui.brand}
        ui={ui}
        onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
        onToggleLang={toggleLang}
        onOpenHelp={() => setModal('help')}
        onGoHome={gameInProgress ? true : null}
      />

      <QuizSwitcher
        quizzes={quizzes}
        activeId={quiz.id}
        ariaLabel={ui.quizNav}
      />

      <main className="stage">
        <div className="host-tip">
          <span className="host-tip-icon" aria-hidden="true">
            🎤
          </span>
          <div className="host-tip-text">
            <b>{tip.title}</b>
            <span>{tip.text}</span>
          </div>
        </div>

        <Game
          quiz={quiz}
          ui={ui}
          lang={lang}
          teamNames={teamNames}
          scores={scores}
          onAddPoints={addPoints}
          onEditTeams={() => setModal('teams')}
          onResetScores={requestResetScores}
          awards={lineupAwards}
          onAward={awardLineup}
          onUndoAward={undoLineupAward}
          onOpenHint={openHint}
          onInProgressChange={setMatchDirty}
          onSaveTeams={saveTeams}
        />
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

      <HowToPlay open={modal === 'help'} ui={ui} onClose={closeHelp} />

      <HintInfo
        open={modal === 'hint'}
        info={ui.hintInfo}
        onClose={() => setModal(null)}
      />

      <HintInfo
        open={modal === 'pathHint'}
        info={ui.pathInfo}
        onClose={() => setModal(null)}
      />

      <TeamSetup
        open={modal === 'teams'}
        names={teamNames}
        scores={scores}
        labels={ui.teams}
        onSave={saveTeams}
        onClose={closeTeams}
      />
    </div>
  );
}
