"use client";

import { AnimatePresence, motion } from "framer-motion";

/**
 * Popup para mostrar badges recién desbloqueados al final de la partida.
 * Recibe una lista de badges (objetos del module badges.js).
 */
export default function BadgePopup({ badges }) {
  if (!badges?.length) return null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <AnimatePresence>
        {badges.map((b, i) => (
          <motion.div
            key={b.id}
            initial={{ scale: 0, rotate: -15, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ delay: i * 0.15, type: "spring", stiffness: 180 }}
            className="card-glass flex flex-col items-center gap-1 bg-gradient-to-br from-neon-yellow/30 to-neon-orange/30 p-4 text-center"
          >
            <motion.div
              animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }}
              className="text-5xl"
            >
              {b.emoji}
            </motion.div>
            <div className="font-display text-lg font-bold text-white">
              {b.name}
            </div>
            <div className="text-xs text-white/80">{b.description}</div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
