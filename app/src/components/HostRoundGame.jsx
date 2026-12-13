import { useCallback, useEffect, useState } from 'react';
import ClueList from './ClueList.jsx';
import PathList from './PathList.jsx';
import AnswerReveal from './AnswerReveal.jsx';
import GulfToggle from './GulfToggle.jsx';
import TeamScoreboard from './TeamScoreboard.jsx';
import { pickQuestion } from '../lib/quizzes.js';
import { selectGulfPool } from '../lib/gulf.js';
import { fill } from '../lib/i18n.js';

/** آخر كام سؤال نستبعدهم عشان ميتكررش نفس السؤال قريب. */
const RECENT_LIMIT = 10;

/**
 * جولة المقدم لألعاب التلميحات والمسار — نفس سلوك الفرع القديم في App.
 */
export default function HostRoundGame({
  quiz,
  ui,
  teamNames,
  scores,
  onAddPoints,
  onEditTeams,
  onResetScores,
  onOpenHint,
  onInProgressChange,
}) {
  const [questionId, setQuestionId] = useState(() => {
    const pool = selectGulfPool(quiz.questions, false);
    return pickQuestion({ ...quiz, questions: pool })?.id ?? null;
  });
  const [gulfMode, setGulfMode] = useState(false);
  const [recent, setRecent] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [questionAward, setQuestionAward] = useState(null);

  const tip = ui.tips[quiz.kind] ?? ui.tips.clues;
  const playableQuestions = selectGulfPool(quiz.questions, gulfMode);
  const question =
    playableQuestions.find((item) => item.id === questionId) ??
    playableQuestions[0] ??
    null;

  useEffect(() => {
    onInProgressChange?.(Boolean(revealed));
    return () => onInProgressChange?.(false);
  }, [revealed, onInProgressChange]);

  const nextQuestion = useCallback(() => {
    const pool = selectGulfPool(quiz.questions, gulfMode);
    const excludeIds = [...recent, question?.id].filter(Boolean);
    const next = pickQuestion({ ...quiz, questions: pool }, { excludeIds });

    setQuestionId(next?.id ?? null);
    setRecent(excludeIds.slice(-RECENT_LIMIT));
    setRevealed(false);
    setQuestionAward(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [quiz, question?.id, recent, gulfMode]);

  const toggleAnswer = useCallback(() => {
    setRevealed((current) => !current);
  }, []);

  const toggleGulf = useCallback(() => {
    setGulfMode((current) => {
      const next = !current;
      const pool = selectGulfPool(quiz.questions, next);
      const nextPick = pickQuestion({ ...quiz, questions: pool });

      setQuestionId(nextPick?.id ?? null);
      setRevealed(false);
      setQuestionAward(null);
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [quiz]);

  function awardQuestion(teamIndex) {
    if (!question || questionAward?.questionId === question.id) return;
    onAddPoints(teamIndex, 1);
    setQuestionAward({ questionId: question.id, team: teamIndex });
  }

  function undoQuestionAward() {
    if (!questionAward) return;
    onAddPoints(questionAward.team, -1);
    setQuestionAward(null);
  }

  if (!question) {
    return <p className="controls-hint">{ui.gulfToggle.empty}</p>;
  }

  return (
    <>
      {quiz.kind === 'path' ? (
        <GulfToggle ui={ui} active={gulfMode} onToggle={toggleGulf} />
      ) : null}

      {quiz.kind === 'clues' || quiz.kind === 'path' ? (
        <button
          type="button"
          className="hint-info-btn"
          onClick={() => onOpenHint?.(quiz.kind)}
        >
          <span aria-hidden="true">💡</span>
          {quiz.kind === 'path' ? ui.pathInfo.button : ui.hintInfo.button}
        </button>
      ) : null}

      <TeamScoreboard
        names={teamNames}
        scores={scores}
        roles={[ui.teams.teamOne, ui.teams.teamTwo]}
        pointsLabel={ui.teams.points}
        editLabel={ui.teams.edit}
        onEdit={onEditTeams}
        resetLabel={ui.teams.resetScores}
        onReset={onResetScores}
      />

      {quiz.kind === 'path' ? (
        <PathList clubs={question.clubs} loans={question.loans} ui={ui} />
      ) : (
        <ClueList clues={question.clues} ariaLabel={ui.cluesAria} />
      )}

      <AnswerReveal
        answer={question.answer}
        meta={question.meta}
        answerLabel={quiz.answerLabel}
        ui={ui}
        revealed={revealed}
        onToggle={toggleAnswer}
      />

      <div className="teams-award">
        <div className="teams-award-head">
          <b>{ui.teams.awardTitle}</b>
          <span>{ui.teams.awardHint}</span>
        </div>

        {questionAward?.questionId === question.id ? (
          <div className="teams-award-done">
            <span>
              {fill(ui.teams.awarded, {
                team: teamNames[questionAward.team],
              })}
            </span>
            <button
              type="button"
              className="points-edit"
              onClick={undoQuestionAward}
            >
              {ui.teams.undo}
            </button>
          </div>
        ) : (
          <div className="teams-award-actions">
            {[0, 1].map((index) => (
              <button
                key={index}
                type="button"
                className={`teams-award-btn is-team-${index + 1}`}
                onClick={() => awardQuestion(index)}
              >
                <span>{teamNames[index]}</span>
                <b>+1</b>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="controls">
        <button type="button" className="primary-btn next-btn" onClick={nextQuestion}>
          <span aria-hidden="true">🎲</span>
          {quiz.nextLabel}
        </button>
      </div>

      <p className="controls-hint">{tip.hint}</p>
    </>
  );
}
