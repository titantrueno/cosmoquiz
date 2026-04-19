"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const COLOR_MAP = {
  pink: "from-neon-pink/80 to-neon-purple/80 shadow-neon-pink",
  purple: "from-neon-purple/80 to-neon-blue/80 shadow-neon-purple",
  blue: "from-neon-blue/80 to-neon-cyan/80 shadow-neon-blue",
  green: "from-neon-green/80 to-neon-cyan/80 shadow-neon-green",
  yellow: "from-neon-yellow/80 to-neon-orange/80 shadow-neon-yellow",
  orange: "from-neon-orange/80 to-neon-pink/80 shadow-neon-pink",
};

export default function CollectionCard({ collection, index = 0 }) {
  const gradient = COLOR_MAP[collection.color] || COLOR_MAP.purple;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.08, type: "spring", stiffness: 130 }}
      whileHover={{ y: -6, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className="group"
    >
      <Link
        href={`/setup/${collection.slug}`}
        className={`card-glass block overflow-hidden bg-gradient-to-br ${gradient} hover:brightness-110 transition`}
      >
        <div className="relative z-10 flex items-start gap-4">
          <motion.div
            className="text-6xl drop-shadow-lg"
            animate={{ rotate: [0, -8, 8, 0] }}
            transition={{
              repeat: Infinity,
              repeatDelay: 2.2 + index * 0.3,
              duration: 1.3,
            }}
          >
            {collection.emoji}
          </motion.div>
          <div className="flex-1">
            <h3 className="font-display text-2xl font-bold text-white text-glow">
              {collection.name}
            </h3>
            <p className="mt-1 text-sm text-white/90">{collection.description}</p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-black/25 px-3 py-1 text-xs font-bold text-white">
              <span>📦</span>
              <span>{collection.count} preguntas</span>
            </div>
          </div>
          <motion.div
            className="self-center rounded-full bg-white/20 p-3 text-2xl"
            whileHover={{ rotate: 25, scale: 1.1 }}
          >
            ▶
          </motion.div>
        </div>
      </Link>
    </motion.div>
  );
}
