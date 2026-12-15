import { describe, expect, it } from 'vitest';
import {
  ROUND_COUNT,
  QUESTIONS_PER_ROUND,
  bankPoints,
  chainValue,
  correctAnswer,
  createTurn,
  dealRounds,
  endRound,
  formatClock,
  isRoundOver,
  pendingPoints,
  shuffle,
  teamForRound,
  totalPoints,
  wrongAnswer,
} from './bank.js';

/** مولد أرقام شبه عشوائي ثابت للاختبارات. */
function seeded(seed = 7) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

describe('سلسلة نقط «بنك»', () => {
  it('القيم بتتضاعف: 1 ← 2 ← 4 ← 8 ← 16', () => {
    expect(chainValue(0)).toBe(0);
    expect(chainValue(1)).toBe(1);
    expect(chainValue(2)).toBe(2);
    expect(chainValue(3)).toBe(4);
    expect(chainValue(4)).toBe(8);
    expect(chainValue(5)).toBe(16);
    expect(chainValue(-2)).toBe(0);
  });

  it('الإجابات الصح المتتالية بتكبّر الرصيد المؤقت', () => {
    let turn = createTurn();
    expect(totalPoints(turn)).toBe(0);

    turn = correctAnswer(turn);
    expect(pendingPoints(turn)).toBe(1);
    expect(totalPoints(turn)).toBe(1);

    turn = correctAnswer(turn);
    expect(totalPoints(turn)).toBe(2);

    turn = correctAnswer(turn);
    expect(totalPoints(turn)).toBe(4);

    turn = correctAnswer(turn);
    expect(totalPoints(turn)).toBe(8);
  });
});

describe('«بنك» والإجابة الغلط', () => {
  it('البنك بيثبّت الرصيد والرجوع للسلسلة من الأول', () => {
    let turn = createTurn();
    turn = correctAnswer(turn);
    turn = correctAnswer(turn);
    turn = correctAnswer(turn);
    expect(totalPoints(turn)).toBe(4);

    turn = bankPoints(turn);
    expect(turn.score).toBe(4);
    expect(turn.streak).toBe(0);
    expect(totalPoints(turn)).toBe(4);

    turn = correctAnswer(turn);
    expect(totalPoints(turn)).toBe(5);
  });

  it('الإجابة الغلط بترجّع السكور لآخر «بنك»', () => {
    let turn = createTurn();
    turn = correctAnswer(turn);
    turn = correctAnswer(turn);
    turn = bankPoints(turn); // 2 متثبتين
    turn = correctAnswer(turn); // رصيد مؤقت 1
    turn = correctAnswer(turn); // رصيد مؤقت 2
    turn = wrongAnswer(turn);

    expect(turn.score).toBe(2);
    expect(pendingPoints(turn)).toBe(0);
    expect(totalPoints(turn)).toBe(2);
  });

  it('لو مفيش «بنك» خالص، الغلط بيرجّع السكور صفر', () => {
    let turn = createTurn();
    turn = correctAnswer(turn);
    turn = correctAnswer(turn);
    turn = correctAnswer(turn);
    turn = wrongAnswer(turn);

    expect(totalPoints(turn)).toBe(0);
  });

  it('بعد الغلط الفريق بيكمّل عادي والسلسلة بتبدأ من 1', () => {
    let turn = createTurn();
    turn = correctAnswer(turn);
    turn = correctAnswer(turn);
    turn = wrongAnswer(turn);
    turn = correctAnswer(turn);

    expect(totalPoints(turn)).toBe(1);
  });

  it('آخر الجولة بيحفظ الرصيد المتبقي تلقائي', () => {
    let turn = createTurn();
    turn = correctAnswer(turn);
    turn = correctAnswer(turn);
    turn = correctAnswer(turn);
    turn = endRound(turn);

    expect(turn.score).toBe(4);
    expect(turn.streak).toBe(0);
    expect(totalPoints(turn)).toBe(4);
  });

  it('البنك على صفر مالوش تأثير', () => {
    const turn = bankPoints(createTurn());
    expect(turn).toEqual({ score: 0, streak: 0 });
  });
});

describe('ترتيب الفرق في الجولات', () => {
  it('بيتبادل كل جولة', () => {
    const order = Array.from({ length: ROUND_COUNT }, (_, round) =>
      teamForRound(round, 0),
    );
    expect(order).toEqual([0, 1, 0, 1, 0, 1]);
  });

  it('لو الفريق التاني بدأ، الترتيب بيتعكس', () => {
    const order = Array.from({ length: ROUND_COUNT }, (_, round) =>
      teamForRound(round, 1),
    );
    expect(order).toEqual([1, 0, 1, 0, 1, 0]);
  });
});

describe('توزيع أسئلة «بنك» على الجولات', () => {
  const questions = Array.from({ length: 100 }, (_, index) => ({
    id: `q${index}`,
  }));

  it('بيعمل ٦ جولات × ١٢ سؤال', () => {
    const rounds = dealRounds(questions, { random: seeded() });

    expect(rounds).toHaveLength(ROUND_COUNT);
    for (const round of rounds) expect(round).toHaveLength(QUESTIONS_PER_ROUND);
  });

  it('مفيش أي سؤال بيتكرر في الماتش لو البنك ٧٢ سؤال أو أكتر', () => {
    const rounds = dealRounds(questions, { random: seeded(3) });
    const ids = rounds.flat().map((question) => question.id);

    expect(ids).toHaveLength(72);
    expect(new Set(ids).size).toBe(72);
  });

  it('الخلط عشوائي ومش بيرجع نفس الترتيب', () => {
    const a = dealRounds(questions, { random: seeded(1) });
    const b = dealRounds(questions, { random: seeded(2) });

    expect(a.flat().map((question) => question.id)).not.toEqual(
      b.flat().map((question) => question.id),
    );
  });

  it('لو البنك أقل من ٧٢، الجولات بتكمل وكل الأسئلة بتظهر قبل ما تتكرر', () => {
    const small = questions.slice(0, 30);
    const rounds = dealRounds(small, { random: seeded(5) });
    const flat = rounds.flat();

    expect(flat).toHaveLength(72);
    expect(new Set(flat.slice(0, 30).map((question) => question.id)).size).toBe(30);
  });

  it('لو مفيش أسئلة بيرجع جولات فاضية من غير ما يقع', () => {
    const rounds = dealRounds([], { random: seeded() });

    expect(rounds).toHaveLength(ROUND_COUNT);
    for (const round of rounds) expect(round).toEqual([]);
  });
});

describe('خلط ووقت «بنك»', () => {
  it('الخلط مش بيعدّل القائمة الأصلية', () => {
    const original = [1, 2, 3, 4, 5];
    const copy = [...original];
    shuffle(original, seeded());
    expect(original).toEqual(copy);
  });

  it('الجولة تخلص بآخر سؤال أو بانتهاء الوقت', () => {
    expect(isRoundOver({ answered: 12, secondsLeft: 80 })).toBe(true);
    expect(isRoundOver({ answered: 3, secondsLeft: 0 })).toBe(true);
    expect(isRoundOver({ answered: 3, secondsLeft: 1 })).toBe(false);
  });

  it('شكل المؤقت بيظهر صح', () => {
    expect(formatClock(120)).toBe('2:00');
    expect(formatClock(61)).toBe('1:01');
    expect(formatClock(9)).toBe('0:09');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(-5)).toBe('0:00');
  });
});
