"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BADGES } from "@/lib/badges";
import { getUnlockedBadges } from "@/lib/storage";

export default function BadgesPage() {
  const [unlocked, setUnlocked] = useState([]);

  useEffect(() => {
    setUnlocked(getUnlockedBadges());
  }, []);

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 pb-20 pt-10">
      <Link href="/" className="btn-ghost text-sm">
        ← Volver
      </Link>
      <h1 className="mt-6 font-display text-4xl font-extrabold">
        🏅{" "}
        <span className="bg-gradient-to-r from-neon-pink to-neon-blue bg-clip-text text-transparent">
          Mis logros
        </span>
      </h1>
      <p className="mt-1 text-white/70">
        Desbloquea medallas jugando partidas y superándote.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {BADGES.map((b) => {
          const owned = unlocked.includes(b.id);
          return (
            <div
              key={b.id}
              className={`card-glass flex items-center gap-4 transition ${
                owned
                  ? "bg-gradient-to-br from-neon-yellow/30 to-neon-orange/30"
                  : "opacity-60 grayscale"
              }`}
            >
              <div className="text-5xl">{owned ? b.emoji : "🔒"}</div>
              <div>
                <div className="font-display text-xl font-bold">{b.name}</div>
                <div className="text-sm text-white/80">{b.description}</div>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
