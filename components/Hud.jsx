"use client";

import { motion, AnimatePresence } from "framer-motion";

/**
 * HUD superior de la partida: vidas, puntos, racha, contador de preguntas.
 */
export default function Hud({
  lives,
  maxLives = 5,
  score,
  streak,
  questionIndex,
  totalQuestions,
  player,
}) {
  const hearts = Array.from({ length: maxLives }, (_, i) => i < lives);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
      {/* Jugador */}
      <div className="flex items-center gap-3">
        <motion.div
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-2xl shadow-neon-purple"
          animate={{ rotate: [0, 8, -8, 0] }}
          transition={{ repeat: Infinity, duration: 3 }}
        >
          {player?.emoji || "🧑‍🚀"}
        </motion.div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-white/60">
            Piloto
          </div>
          <div className="font-display text-lg font-bold leading-tight">
            {player?.name || "Invitado"}
          </div>
        </div>
      </div>

      {/* Vidas */}
      <div className="flex items-center gap-1">
        {hearts.map((alive, i) => (
          <motion.span
            key={i}
            initial={false}
            animate={{
              scale: alive ? [1, 1.2, 1] : 0.8,
              opacity: alive ? 1 : 0.25,
            }}
            transition={{ duration: 0.3 }}
            className="text-2xl drop-shadow"
          >
            {alive ? "❤️" : "🤍"}
          </motion.span>
        ))}
      </div>

      {/* Puntos */}
      <div className="text-center">
        <div className="text-[10px] uppercase tracking-wider text-white/60">
          Puntos
        </div>
        <motion.div
          key={score}
          initial={{ scale: 1.4, color: "#facc15" }}
          animate={{ scale: 1, color: "#ffffff" }}
          transition={{ duration: 0.4 }}
          className="font-display text-2xl font-extrabold"
        >
          {score.toLocaleString()}
        </motion.div>
      </div>

      {/* Racha */}
      <div className="flex items-center gap-2">
        <AnimatePresence mode="popLayout">
          {streak >= 2 && (
            <motion.div
              key="streak"
              initial={{ scale: 0, rotate: -30, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="flex items-center gap-1 rounded-full bg-gradient-to-r from-neon-orange to-neon-pink px-3 py-1 font-bold shadow-neon-pink"
            >
              <motion.span
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
              >
                🔥
              </motion.span>
              <span>×{streak}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Progreso */}
      <div className="text-right">
        <div className="text-[10px] uppercase tracking-wider text-white/60">
          Pregunta
        </div>
        <div className="font-display text-lg font-bold">
          {questionIndex + 1}
          <span className="text-white/50"> / {totalQuestions}</span>
        </div>
      </div>

      {/* Barra progreso (fila propia) */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
        <motion.div
          key={questionIndex}
          initial={{ width: 0 }}
          animate={{
            width: `${((questionIndex + 1) / totalQuestions) * 100}%`,
          }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
          className="h-full rounded-full bg-gradient-to-r from-neon-pink via-neon-purple to-neon-blue"
        />
      </div>
    </div>
  );
}
