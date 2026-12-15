import { useEffect, useRef, useState } from 'react';
import TeamScoreboard from './TeamScoreboard.jsx';
import {
  QUESTIONS_PER_ROUND,
  ROUND_COUNT,
  ROUND_SECONDS,
  chainValue,
  dealRounds,
  formatClock,
  teamForRound,
} from '../lib/bank.js';
import { fill } from '../lib/i18n.js';

/**
 * لعبة «بنك / Bank» — فريقين، ٦ جولات متبادلة.
 * كل جولة ١٢ سؤال أو دقيقتين، وكل إجابة صح بتضاعف الرصيد المؤقت
 * لحد ما الفريق يقول «بنك» أو الجولة تخلص (بتتحفظ تلقائي).
 */
export default function BankGame({
  quiz,
  ui,
  teamNames,
  scores,
  onAddPoints,
  onEditTeams,
  onResetScores,
  onInProgressChange,
  onSaveTeams,
}) {
  const labels = ui.bank;
  const roleNames = [ui.teams.teamOne, ui.teams.teamTwo];

  const [stage, setStage] = useState('setup'); // setup | playing | roundEnd | done
  const [starter, setStarter] = useState(0);
  const [setupNames, setSetupNames] = useState(() => [
    teamNames?.[0] ?? '',
    teamNames?.[1] ?? '',
  ]);
  const [rounds, setRounds] = useState([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [streaks, setStreaks] = useState([0, 0]);
  const [answerVisible, setAnswerVisible] = useState(true);
  const [judged, setJudged] = useState(null);
  const [bankNotice, setBankNotice] = useState(null);
  const [summary, setSummary] = useState(null);
  const roundClosedRef = useRef(false);

  const inProgress = stage === 'playing' || stage === 'roundEnd';

  useEffect(() => {
    setSetupNames([teamNames?.[0] ?? '', teamNames?.[1] ?? '']);
  }, [teamNames?.[0], teamNames?.[1]]);

  useEffect(() => {
    onInProgressChange?.(inProgress);
    return () => onInProgressChange?.(false);
  }, [inProgress, onInProgressChange]);

  const currentTeam = teamForRound(roundIndex, starter);
  const currentStreak = streaks[currentTeam] ?? 0;
  const pending = chainValue(currentStreak);
  const currentScore = scores?.[currentTeam] ?? 0;
  const total = currentScore + pending;
  const currentId = rounds[roundIndex]?.[answered];
  const currentQuestion = currentId
    ? quiz.questions.find((question) => question.id === currentId) ?? null
    : null;

  useEffect(() => {
    if (stage !== 'playing') return undefined;

    const id = setInterval(() => {
      setSecondsLeft((current) => (current > 0 ? current - 1 : 0));
    }, 1000);

    return () => clearInterval(id);
  }, [stage, roundIndex]);

  useEffect(() => {
    if (stage !== 'playing' || secondsLeft > 0) return;
    finishRound('time');
    // finishRound guarded against double calls by roundClosedRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, secondsLeft]);

  function startMatch() {
    if (!quiz.questions.length) return;

    onSaveTeams?.(setupNames);

    const dealt = dealRounds(quiz.questions, {
      rounds: ROUND_COUNT,
      perRound: QUESTIONS_PER_ROUND,
    });

    setRounds(dealt.map((round) => round.map((question) => question.id)));
    setRoundIndex(0);
    setAnswered(0);
    setSecondsLeft(ROUND_SECONDS);
    setStreaks([0, 0]);
    setAnswerVisible(true);
    setJudged(null);
    setBankNotice(null);
    setSummary(null);
    roundClosedRef.current = false;
    setStage('playing');
  }

  function finishRound(reason) {
    if (roundClosedRef.current) return;
    roundClosedRef.current = true;

    const team = teamForRound(roundIndex, starter);
    const autoBanked = chainValue(streaks[team] ?? 0);

    if (autoBanked > 0) onAddPoints(team, autoBanked);

    setStreaks([0, 0]);
    setAnswerVisible(true);
    setJudged(null);
    setBankNotice(null);
    setSummary({ reason, team, autoBanked });
    setStage('roundEnd');
  }

  function startNextRound() {
    setRoundIndex((current) => current + 1);
    setAnswered(0);
    setSecondsLeft(ROUND_SECONDS);
    setStreaks([0, 0]);
    setAnswerVisible(true);
    setJudged(null);
    setBankNotice(null);
    setSummary(null);
    roundClosedRef.current = false;
    setStage('playing');
  }

  function playAgain() {
    setRounds([]);
    setRoundIndex(0);
    setAnswered(0);
    setSecondsLeft(ROUND_SECONDS);
    setStreaks([0, 0]);
    setAnswerVisible(true);
    setJudged(null);
    setBankNotice(null);
    setSummary(null);
    roundClosedRef.current = false;
    setStage('setup');
  }

  function judge(correct) {
    if (stage !== 'playing' || !currentQuestion || judged) return;

    const team = currentTeam;
    const before = pending;
    let after = 0;

    if (correct) {
      const nextStreak = currentStreak + 1;
      after = chainValue(nextStreak);
      setStreaks((current) =>
        current.map((streak, index) => (index === team ? nextStreak : streak)),
      );
    } else {
      setStreaks((current) =>
        current.map((streak, index) => (index === team ? 0 : streak)),
      );
    }

    setBankNotice(null);
    setJudged({ correct, before, after });
  }

  function handleBank() {
    if (stage !== 'playing' || pending <= 0 || judged) return;

    const team = currentTeam;
    const amount = pending;

    onAddPoints(team, amount);
    setStreaks([0, 0]);
    setBankNotice(
      fill(labels.bankDone, { points: amount, team: teamNames[team] }),
    );
  }

  function nextQuestion() {
    if (stage !== 'playing' || !judged) return;

    if (answered + 1 >= QUESTIONS_PER_ROUND) {
      finishRound('questions');
      return;
    }

    setAnswered((current) => current + 1);
    setAnswerVisible(true);
    setJudged(null);
    setBankNotice(null);
  }

  const winnerIndex =
    scores?.[0] === scores?.[1] ? null : (scores?.[0] ?? 0) > (scores?.[1] ?? 0) ? 0 : 1;

  return (
    <section className="bank-game" aria-label={labels.boardAria}>
      <TeamScoreboard
        names={teamNames}
        scores={scores}
        roles={roleNames}
        pointsLabel={labels.points}
        activeIndex={stage === 'playing' ? currentTeam : null}
        activeLabel={labels.turnLabel}
        editLabel={ui.teams.edit}
        onEdit={onEditTeams}
        resetLabel={ui.teams.resetScores}
        onReset={onResetScores}
      />

      {stage === 'setup' ? (
        <div className="bank-start">
          <span className="bank-start-emoji" aria-hidden="true">
            🏦
          </span>
          <h3 className="bank-start-title">{labels.setupTitle}</h3>
          <p className="bank-start-goal">{labels.setupGoal}</p>

          <h4 className="bank-starter-title">{labels.teamNamesTitle}</h4>
          <div className="bank-name-grid">
            {[0, 1].map((index) => (
              <label key={index} className="bank-name-field">
                <span className="bank-starter-role">{roleNames[index]}</span>
                <input
                  type="text"
                  className="bank-name-input"
                  value={setupNames[index] ?? ''}
                  maxLength={28}
                  placeholder={roleNames[index]}
                  onChange={(event) => {
                    const value = event.target.value;
                    setSetupNames((current) =>
                      current.map((name, nameIndex) =>
                        nameIndex === index ? value : name,
                      ),
                    );
                  }}
                />
              </label>
            ))}
          </div>

          <h4 className="bank-starter-title">{labels.starterTitle}</h4>
          <div
            className="bank-starter-grid"
            role="radiogroup"
            aria-label={labels.starterTitle}
          >
            {[0, 1].map((index) => (
              <button
                key={index}
                type="button"
                role="radio"
                aria-checked={starter === index}
                className={`bank-starter-card ${starter === index ? 'is-selected' : ''}`}
                onClick={() => setStarter(index)}
              >
                <span className="bank-starter-role">{roleNames[index]}</span>
                <span className="bank-starter-name">
                  {setupNames[index]?.trim() || teamNames[index]}
                </span>
              </button>
            ))}
          </div>
          <p className="bank-starter-hint">{labels.starterHint}</p>

          <button type="button" className="primary-btn full" onClick={startMatch}>
            {labels.start}
          </button>
        </div>
      ) : null}

      {stage === 'playing' && currentQuestion ? (
        <>
          <div className="bank-hud">
            <div className="bank-hud-top">
              <span className="bank-round">
                {fill(labels.roundLabel, {
                  round: roundIndex + 1,
                  total: ROUND_COUNT,
                })}
              </span>
              <span className={`bank-clock ${secondsLeft <= 15 ? 'is-low' : ''}`}>
                {fill(labels.clockLabel, { time: formatClock(secondsLeft) })}
              </span>
            </div>

            <div className="bank-hud-meta">
              <span className="bank-team-turn">
                {fill(labels.teamRound, { team: teamNames[currentTeam] })}
              </span>
              <span className="bank-qcount">
                {fill(labels.questionLabel, {
                  current: answered + 1,
                  total: QUESTIONS_PER_ROUND,
                })}
              </span>
            </div>

            <div className="bank-balance">
              <div className="bank-balance-item">
                <span>{labels.lockedLabel}</span>
                <b>{currentScore}</b>
              </div>
              <div
                className={`bank-balance-item is-pending ${pending > 0 ? 'has-value' : ''}`}
              >
                <span>{labels.pendingLabel}</span>
                <b>+{pending}</b>
              </div>
              <div className="bank-balance-item is-total">
                <span>{labels.totalLabel}</span>
                <b>{total}</b>
              </div>
            </div>

            <span className="bank-streak">
              {fill(labels.streakLabel, { count: currentStreak })}
            </span>
          </div>

          {bankNotice ? (
            <p className="bank-notice" role="status">
              {bankNotice}
            </p>
          ) : null}

          <div className="bank-card">
            <p className="bank-question">{currentQuestion.question}</p>

            {answerVisible ? (
              <div className="risk-answer bank-answer">
                <span className="risk-answer-label">{labels.answerLabel}</span>
                <p className="risk-answer-text">{currentQuestion.answer}</p>
                <button
                  type="button"
                  className="risk-hide-btn"
                  onClick={() => setAnswerVisible(false)}
                >
                  {labels.hide}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="primary-btn full risk-reveal-btn"
                onClick={() => setAnswerVisible(true)}
              >
                {labels.reveal}
              </button>
            )}

            <div className="bank-actions">
              <button
                type="button"
                className="bank-btn"
                onClick={handleBank}
                disabled={pending <= 0 || Boolean(judged)}
              >
                <span aria-hidden="true">🏦</span>
                {pending > 0
                  ? fill(labels.bankButton, { points: pending })
                  : labels.bankEmpty}
              </button>
              <p className="bank-bank-hint">{labels.bankHint}</p>
            </div>

            {judged ? (
              <div
                className={`risk-result bank-result ${judged.correct ? 'is-correct' : 'is-wrong'}`}
              >
                <div className="risk-result-top">
                  <span className="risk-result-title">
                    {judged.correct ? labels.resultCorrect : labels.resultWrong}
                  </span>
                  <span className="risk-result-delta">
                    {judged.correct
                      ? `+${judged.after}`
                      : judged.before > 0
                        ? `−${judged.before}`
                        : '0'}
                  </span>
                </div>
                {judged.correct ? (
                  <p className="risk-result-note">
                    {fill(labels.resultCorrectNote, { points: judged.after })}
                  </p>
                ) : judged.before > 0 ? (
                  <p className="risk-result-note">
                    {fill(labels.resultWrongNote, { lost: judged.before })}
                  </p>
                ) : null}
                <button type="button" className="primary-btn full" onClick={nextQuestion}>
                  {labels.next}
                </button>
              </div>
            ) : (
              <div className="risk-judge">
                <button
                  type="button"
                  className="risk-judge-btn is-correct"
                  onClick={() => judge(true)}
                >
                  {labels.correct}
                </button>
                <button
                  type="button"
                  className="risk-judge-btn is-wrong"
                  onClick={() => judge(false)}
                >
                  {labels.wrong}
                </button>
              </div>
            )}
          </div>
        </>
      ) : null}

      {stage === 'roundEnd' && summary ? (
        <div className="risk-final bank-summary">
          <span className="risk-final-emoji" aria-hidden="true">
            🏦
          </span>
          <h3 className="risk-final-title">
            {fill(labels.roundEndTitle, { round: roundIndex + 1 })}
          </h3>
          <p className="bank-summary-team">
            {fill(labels.teamRound, { team: teamNames[summary.team] })}
          </p>
          <p className="bank-summary-reason">
            {summary.reason === 'time'
              ? labels.roundEndTime
              : labels.roundEndQuestions}
          </p>
          <p className="bank-summary-bank">
            {summary.autoBanked > 0
              ? fill(labels.roundAutoBank, {
                  points: summary.autoBanked,
                  team: teamNames[summary.team],
                })
              : labels.roundAutoBankNone}
          </p>

          <div className="risk-final-scores">
            {[0, 1].map((index) => (
              <div key={index} className="risk-final-score">
                <span>{teamNames[index]}</span>
                <b>{scores?.[index] ?? 0}</b>
              </div>
            ))}
          </div>
          <p className="risk-final-label">{labels.finalScore}</p>

          <button
            type="button"
            className="primary-btn full"
            onClick={
              roundIndex + 1 >= ROUND_COUNT
                ? () => setStage('done')
                : startNextRound
            }
          >
            {roundIndex + 1 >= ROUND_COUNT ? labels.showResult : labels.nextRound}
          </button>
        </div>
      ) : null}

      {stage === 'done' ? (
        <div className="risk-final">
          <span className="risk-final-emoji" aria-hidden="true">
            🏆
          </span>
          <h3 className="risk-final-title">
            {winnerIndex === null ? labels.tie : labels.winner}
          </h3>
          {winnerIndex === null ? null : (
            <p className="risk-final-name">{teamNames[winnerIndex]}</p>
          )}

          <div className="risk-final-scores">
            {[0, 1].map((index) => (
              <div key={index} className="risk-final-score">
                <span>{teamNames[index]}</span>
                <b>{scores?.[index] ?? 0}</b>
              </div>
            ))}
          </div>
          <p className="risk-final-label">{labels.finalScore}</p>

          <button type="button" className="primary-btn full" onClick={playAgain}>
            {labels.playAgain}
          </button>
        </div>
      ) : null}
    </section>
  );
}
