// ---- Constantes de juego ----
export const GAME_CONFIG = {
  totalQuestions: 30,
  startLives: 3,
  maxLives: 5,
  pointsPerCorrect: 100,
  pointsPerExtraLife: 1000, // cada 1000 puntos → +1 vida
  streakBonus: {
    3: 50, // +50 por 3 seguidas
    5: 150,
    10: 400,
  },
  timePerQuestion: 25, // segundos (informativo; la UI puede usarlo)
};

const EMOJIS = [
  "🚀", "👾", "🦄", "🐼", "🐸", "🦊", "🐨", "🐵",
  "🐙", "🦖", "🦉", "🐲", "🧙", "🧚", "🧑‍🚀", "🦸",
  "🤖", "👻", "🐯", "🦁", "🐰", "🦜", "🦩", "🌟",
];

export function getEmojis() {
  return [...EMOJIS];
}

/** Mezcla Fisher–Yates sin mutar el array de entrada. */
export function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Selecciona aleatoriamente `count` preguntas del conjunto.
 * Si hay menos preguntas que `count`, repite barajando tandas completas
 * para que siempre podamos jugar 30 preguntas.
 */
export function pickQuestions(all, count) {
  if (!all?.length) return [];
  const out = [];
  while (out.length < count) {
    const needed = count - out.length;
    const batch = shuffle(all).slice(0, Math.min(all.length, needed));
    out.push(...batch);
  }
  return out.slice(0, count);
}

/** Verifica si la respuesta del usuario es correcta según el tipo. */
export function isAnswerCorrect(question, userAnswer) {
  switch (question.type) {
    case "mo": {
      const expected = Array.isArray(question.answer) ? question.answer : [question.answer];
      const given = Array.isArray(userAnswer) ? userAnswer : [];
      if (expected.length !== given.length) return false;
      const e = [...expected].sort();
      const g = [...given].sort();
      return e.every((v, i) => v === g[i]);
    }
    case "fill":
    case "so":
    default: {
      if (Array.isArray(question.answer)) {
        return question.answer.some(
          (a) => normalize(a) === normalize(userAnswer)
        );
      }
      return normalize(question.answer) === normalize(userAnswer);
    }
  }
}

function normalize(v) {
  if (v == null) return "";
  return String(v).trim().toLowerCase();
}

/** Calcula puntos por acierto teniendo en cuenta la racha. */
export function scoreForAnswer(streakAfterCorrect) {
  let pts = GAME_CONFIG.pointsPerCorrect;
  const bonus = GAME_CONFIG.streakBonus[streakAfterCorrect];
  if (bonus) pts += bonus;
  return pts;
}

/**
 * Dado el total de puntos antes y después, devuelve cuántas vidas extra ha ganado.
 * 1 vida por cada umbral de 1000 cruzado.
 */
export function livesEarned(scoreBefore, scoreAfter) {
  const threshold = GAME_CONFIG.pointsPerExtraLife;
  return Math.floor(scoreAfter / threshold) - Math.floor(scoreBefore / threshold);
}
