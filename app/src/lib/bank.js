/**
 * منطق لعبة «بنك» — ٦ جولات، كل جولة ١٢ سؤال أو دقيقتين.
 * كل إجابة صح بتضاعف الرصيد المؤقت: 1 ← 2 ← 4 ← 8 ← 16...
 * «بنك» بيثبّت الرصيد المؤقت في السكور ويرجّع السلسلة من الأول،
 * والإجابة الغلط بتضيّع الرصيد المؤقت وترجّع السكور لآخر «بنك».
 */

export const ROUND_COUNT = 6;
export const QUESTIONS_PER_ROUND = 12;
export const ROUND_SECONDS = 120;

/** قيمة السلسلة: أول إجابة صح = 1، وبعدها 2، 4، 8... */
export function chainValue(streak) {
  if (!Number.isInteger(streak) || streak <= 0) return 0;
  return 2 ** (streak - 1);
}

/** خلط عشوائي (Fisher-Yates) من غير ما يعدّل القائمة الأصلية. */
export function shuffle(list, random = Math.random) {
  if (!Array.isArray(list)) return [];
  const pool = [...list];

  for (let index = pool.length - 1; index > 0; index -= 1) {
    const pick = Math.floor(random() * (index + 1));
    [pool[index], pool[pick]] = [pool[pick], pool[index]];
  }

  return pool;
}

/**
 * بيوزّع الأسئلة على الجولات: كل جولة ١٢ سؤال، ومفيش سؤال بيتكرر
 * طالما عدد الأسئلة يكفي (٧٢ سؤال على الأقل). لو البنك أصغر من المطلوب
 * بيعيد الخلط ويستخدم الأسئلة تاني بعد ما تخلص كلها.
 */
export function dealRounds(
  questions,
  {
    rounds = ROUND_COUNT,
    perRound = QUESTIONS_PER_ROUND,
    random = Math.random,
  } = {},
) {
  const source = Array.isArray(questions) ? questions.filter(Boolean) : [];
  if (source.length === 0) {
    return Array.from({ length: Math.max(0, rounds) }, () => []);
  }

  const dealt = [];
  let pool = shuffle(source, random);
  let cursor = 0;

  for (let round = 0; round < rounds; round += 1) {
    const hand = [];

    while (hand.length < perRound) {
      if (cursor >= pool.length) {
        pool = shuffle(source, random);
        cursor = 0;
      }
      hand.push(pool[cursor]);
      cursor += 1;
    }

    dealt.push(hand);
  }

  return dealt;
}

/** الفريق اللي بيجاوب في الجولة: بيتبادل كل جولة (starter = 0 أو 1). */
export function teamForRound(roundIndex, starter = 0) {
  const round = Math.max(0, Math.floor(roundIndex));
  return (round + (starter ? 1 : 0)) % 2;
}

/** حالة فريق في الجولة: السكور المثبّت + عدد الإجابات الصح المتتالية. */
export function createTurn(score = 0) {
  return {
    score: Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0,
    streak: 0,
  };
}

/** الرصيد المؤقت اللي لسه مش متثبّت في السكور. */
export function pendingPoints(turn) {
  return chainValue(turn?.streak ?? 0);
}

/** السكور اللي بيتعرض للفريق = المثبّت + الرصيد المؤقت. */
export function totalPoints(turn) {
  const score = Number.isFinite(turn?.score) ? turn.score : 0;
  return score + pendingPoints(turn);
}

/** إجابة صح: السلسلة تزيد والرصيد المؤقت يتضاعف. */
export function correctAnswer(turn) {
  const current = createTurn(turn?.score ?? 0);
  return {
    score: current.score,
    streak: (turn?.streak ?? 0) + 1,
  };
}

/** إجابة غلط: الرصيد المؤقت يضيع والسكور يفضل على آخر «بنك». */
export function wrongAnswer(turn) {
  const current = createTurn(turn?.score ?? 0);
  return {
    score: current.score,
    streak: 0,
  };
}

/** «بنك»: الرصيد المؤقت يتثبّت في السكور والسلسلة ترجع من الأول. */
export function bankPoints(turn) {
  return {
    score: totalPoints(turn),
    streak: 0,
  };
}

/** آخر الجولة (١٢ سؤال أو انتهاء الوقت): أي رصيد متبقي بيتحفظ تلقائي. */
export function endRound(turn) {
  return bankPoints(turn);
}

/** هل خلصت الجولة؟ (آخر سؤال أو الوقت خلص) */
export function isRoundOver({
  answered = 0,
  perRound = QUESTIONS_PER_ROUND,
  secondsLeft = ROUND_SECONDS,
} = {}) {
  return answered >= perRound || secondsLeft <= 0;
}

/** شكل المؤقت: 120 → "2:00". */
export function formatClock(seconds) {
  const safe = Math.max(0, Math.ceil(Number.isFinite(seconds) ? seconds : 0));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
