/**
 * Sistema de logros. Cada badge tiene:
 *  - id: identificador único
 *  - name: nombre mostrado
 *  - description: breve, para explicar por qué se ha ganado
 *  - emoji: icono visual
 *  - check: (stats) => true/false — evaluado al final de la partida
 *
 * stats esperado:
 * {
 *   correct: number,
 *   total: number,              // total de preguntas respondidas
 *   maxStreak: number,
 *   livesLeft: number,
 *   score: number,
 *   won: boolean,
 *   collectionSlug: string,
 *   previousWins: number,       // partidas ganadas previamente
 * }
 */
export const BADGES = [
  {
    id: "first-correct",
    name: "¡Primer acierto!",
    description: "Has acertado tu primera pregunta.",
    emoji: "⭐",
    check: (s) => s.correct >= 1,
  },
  {
    id: "streak-5",
    name: "Racha estelar",
    description: "5 respuestas correctas seguidas.",
    emoji: "🔥",
    check: (s) => s.maxStreak >= 5,
  },
  {
    id: "streak-10",
    name: "En combustión",
    description: "¡10 seguidas sin fallar!",
    emoji: "☄️",
    check: (s) => s.maxStreak >= 10,
  },
  {
    id: "victory",
    name: "Misión cumplida",
    description: "Terminaste la partida con vidas.",
    emoji: "🏆",
    check: (s) => s.won,
  },
  {
    id: "perfect",
    name: "Partida perfecta",
    description: "¡Ninguna pregunta fallada!",
    emoji: "💎",
    check: (s) => s.won && s.correct === s.total && s.total >= 10,
  },
  {
    id: "explorer",
    name: "Explorador novato",
    description: "Primera victoria en una colección.",
    emoji: "🧭",
    check: (s) => s.won && s.previousWins === 0,
  },
  {
    id: "score-1000",
    name: "Mil puntos",
    description: "Has superado los 1000 puntos.",
    emoji: "🌟",
    check: (s) => s.score >= 1000,
  },
  {
    id: "score-3000",
    name: "Tres mil puntos",
    description: "3000 puntos. ¡Imparable!",
    emoji: "💫",
    check: (s) => s.score >= 3000,
  },
  {
    id: "survivor",
    name: "Superviviente",
    description: "Ganaste con solo 1 vida restante.",
    emoji: "❤️‍🩹",
    check: (s) => s.won && s.livesLeft === 1,
  },
];

/** Devuelve los badges desbloqueados para los stats dados. */
export function evaluateBadges(stats) {
  return BADGES.filter((b) => {
    try {
      return b.check(stats);
    } catch {
      return false;
    }
  });
}
