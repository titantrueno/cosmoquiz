"use client";

import { motion } from "framer-motion";

/**
 * Astronauta animado en SVG. Estado:
 *  - "idle"      : flota normal
 *  - "happy"     : sonríe grande (respuesta correcta)
 *  - "sad"       : triste (fallo)
 *  - "celebrate" : brazos arriba (victoria)
 */
export default function Mascot({ state = "idle", size = 160 }) {
  const mouth =
    state === "happy" || state === "celebrate"
      ? "M 80 115 Q 100 135 120 115"
      : state === "sad"
      ? "M 80 125 Q 100 110 120 125"
      : "M 85 118 Q 100 128 115 118";

  const eyeShine =
    state === "sad" ? "#bcd4ff" : state === "celebrate" ? "#fff7a8" : "#ffffff";

  return (
    <motion.div
      initial={{ y: 0, scale: 0.9, opacity: 0 }}
      animate={{
        y: state === "sad" ? 10 : [0, -12, 0],
        scale: state === "celebrate" ? [1, 1.12, 1] : 1,
        opacity: 1,
        rotate: state === "celebrate" ? [0, -6, 6, 0] : 0,
      }}
      transition={{
        y: { repeat: Infinity, duration: 3.5, ease: "easeInOut" },
        scale: { repeat: Infinity, duration: 0.9 },
        rotate: { repeat: Infinity, duration: 1.2 },
      }}
      style={{ width: size, height: size }}
      className="relative select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 200 200"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="visor" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#5eead4" />
            <stop offset="60%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </radialGradient>
          <linearGradient id="suit" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#d8d4ff" />
          </linearGradient>
        </defs>
        {/* Mochila */}
        <rect x="55" y="70" width="90" height="80" rx="18" fill="#c7d2fe" />
        {/* Cuerpo traje */}
        <rect x="60" y="78" width="80" height="90" rx="28" fill="url(#suit)" stroke="#a5b4fc" strokeWidth="2" />
        {/* Casco */}
        <circle cx="100" cy="80" r="48" fill="#ffffff" stroke="#a5b4fc" strokeWidth="3" />
        {/* Visor */}
        <ellipse cx="100" cy="85" rx="34" ry="32" fill="url(#visor)" />
        {/* Brillos del visor */}
        <ellipse cx="88" cy="72" rx="9" ry="5" fill="#ffffff" opacity="0.75" />
        <ellipse cx="115" cy="95" rx="4" ry="2" fill="#ffffff" opacity="0.5" />

        {/* Cara dentro del visor */}
        <g>
          <circle cx="90" cy="95" r="4" fill={eyeShine} />
          <circle cx="112" cy="95" r="4" fill={eyeShine} />
          <path
            d={mouth}
            fill="none"
            stroke={eyeShine}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>

        {/* Brazos */}
        {state === "celebrate" ? (
          <>
            <path d="M 60 95 Q 35 55 45 35" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" fill="none" />
            <path d="M 140 95 Q 165 55 155 35" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" fill="none" />
            <circle cx="45" cy="32" r="8" fill="#ffffff" />
            <circle cx="155" cy="32" r="8" fill="#ffffff" />
          </>
        ) : (
          <>
            <rect x="45" y="95" width="18" height="55" rx="9" fill="#ffffff" />
            <rect x="137" y="95" width="18" height="55" rx="9" fill="#ffffff" />
          </>
        )}

        {/* Piernas */}
        <rect x="72" y="155" width="22" height="30" rx="10" fill="#ffffff" />
        <rect x="106" y="155" width="22" height="30" rx="10" fill="#ffffff" />

        {/* Emblema Anthropic-like (una estrellita) */}
        <g transform="translate(100 135)">
          <path
            d="M 0 -8 L 2 -2 L 8 0 L 2 2 L 0 8 L -2 2 L -8 0 L -2 -2 Z"
            fill="#fde68a"
          />
        </g>

        {state === "sad" && (
          <>
            {/* Lagrimitas */}
            <circle cx="85" cy="108" r="2.5" fill="#93c5fd" />
            <circle cx="115" cy="108" r="2.5" fill="#93c5fd" />
          </>
        )}
      </svg>
    </motion.div>
  );
}
