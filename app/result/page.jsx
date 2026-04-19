"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import Mascot from "@/components/Mascot";
import BadgePopup from "@/components/BadgePopup";
import { BADGES, evaluateBadges } from "@/lib/badges";
import {
  addHighscore,
  countWins,
  unlockBadges,
} from "@/lib/storage";

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <Wrapper>
          <div className="flex flex-col items-center gap-4 py-20">
            <Mascot size={140} state="idle" />
            <p className="font-display text-xl">Calculando resultado...</p>
          </div>
        </Wrapper>
      }
    >
      <ResultContent />
    </Suspense>
  );
}

function ResultContent() {
  const params = useSearchParams();
  const status = params.get("status") || "lost";
  const won = status === "won";
  const [result, setResult] = useState(null);
  const [freshBadges, setFreshBadges] = useState([]);

  useEffect(() => {
    let data = null;
    try {
      const raw = sessionStorage.getItem("cosmoquiz_last_result");
      if (raw) data = JSON.parse(raw);
    } catch {}
    if (!data) {
      setResult(null);
      return;
    }
    setResult(data);

    // Guardar highscore
    addHighscore(data.collectionSlug, {
      name: data.player?.name || "Anónimo",
      emoji: data.player?.emoji || "🧑‍🚀",
      score: data.score,
      won: data.won,
      date: data.at,
    });

    // Evaluar badges
    const previousWins = Math.max(0, countWins(data.collectionSlug) - (data.won ? 1 : 0));
    const earned = evaluateBadges({
      correct: data.correct,
      total: data.total,
      maxStreak: data.maxStreak,
      livesLeft: data.livesLeft,
      score: data.score,
      won: data.won,
      collectionSlug: data.collectionSlug,
      previousWins,
    });
    const freshIds = unlockBadges(earned.map((b) => b.id));
    setFreshBadges(BADGES.filter((b) => freshIds.includes(b.id)));

    // Confeti si gana
    if (data.won) {
      launchConfetti();
    }
  }, []);

  const accuracy = useMemo(() => {
    if (!result) return 0;
    const total = result.total || 1;
    return Math.round((result.correct / total) * 100);
  }, [result]);

  if (!result) {
    return (
      <Wrapper>
        <div className="card-glass text-center">
          <p className="text-lg">
            ¡Vaya! No he encontrado los datos de la partida.
          </p>
          <Link href="/" className="btn-primary mt-4">
            Volver al inicio
          </Link>
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4 text-center"
      >
        <Mascot size={180} state={won ? "celebrate" : "sad"} />
        <motion.h1
          initial={{ scale: 0.7 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 140 }}
          className="font-display text-5xl font-extrabold sm:text-6xl"
        >
          {won ? (
            <span className="bg-gradient-to-r from-neon-yellow via-neon-orange to-neon-pink bg-clip-text text-transparent">
              ¡HAS GANADO!
            </span>
          ) : (
            <span className="bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">
              Misión interrumpida
            </span>
          )}
        </motion.h1>
        <p className="max-w-lg text-lg text-white/80">
          {won
            ? `¡Lo conseguiste, ${result.player?.name}! Has completado las ${result.total} preguntas. 🚀`
            : `¡Casi, ${result.player?.name}! Cada intento te hace más fuerte. ¿Lo pruebas otra vez? 💫`}
        </p>
      </motion.div>

      {/* Stats */}
      <div className="mt-10 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <Stat emoji="⭐" label="Puntos" value={result.score.toLocaleString()} />
        <Stat emoji="✅" label="Aciertos" value={`${result.correct}/${result.total}`} />
        <Stat emoji="🎯" label="Precisión" value={`${accuracy}%`} />
        <Stat emoji="🔥" label="Mejor racha" value={`×${result.maxStreak}`} />
      </div>

      {/* Badges nuevos */}
      {freshBadges.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-center font-display text-2xl font-bold">
            ✨ Logros desbloqueados
          </h2>
          <BadgePopup badges={freshBadges} />
        </section>
      )}

      {/* Acciones */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <Link href={`/play/${result.collectionSlug}`} className="btn-primary">
          🔁 Jugar otra vez
        </Link>
        <Link href={`/setup/${result.collectionSlug}`} className="btn-secondary">
          ✍️ Cambiar piloto
        </Link>
        <Link href="/" className="btn-ghost">
          🏠 Inicio
        </Link>
      </div>
    </Wrapper>
  );
}

function Stat({ emoji, label, value }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card-glass text-center"
    >
      <div className="text-4xl">{emoji}</div>
      <div className="mt-1 text-xs uppercase tracking-wider text-white/60">
        {label}
      </div>
      <div className="font-display text-3xl font-extrabold">{value}</div>
    </motion.div>
  );
}

function Wrapper({ children }) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 pb-20 pt-10">
      {children}
    </main>
  );
}

function launchConfetti() {
  const duration = 1500;
  const end = Date.now() + duration;
  const colors = ["#ff4ecd", "#a855f7", "#38bdf8", "#facc15", "#4ade80"];

  (function frame() {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 70,
      origin: { x: 0, y: 0.6 },
      colors,
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 70,
      origin: { x: 1, y: 0.6 },
      colors,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();

  // Ráfaga central al inicio
  confetti({
    particleCount: 120,
    spread: 120,
    origin: { y: 0.4 },
    colors,
  });
}
