"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAllHighscores } from "@/lib/storage";

export default function HighscoresPage() {
  const [all, setAll] = useState({});
  const [collections, setCollections] = useState([]);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    setAll(getAllHighscores());
    fetch("/api/collections")
      .then((r) => r.json())
      .then((d) => {
        setCollections(d.collections || []);
        if (d.collections?.[0]) setSelected(d.collections[0].slug);
      })
      .catch(() => {});
  }, []);

  const scores = selected ? all[selected] || [] : [];
  const current = collections.find((c) => c.slug === selected);

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 pb-20 pt-10">
      <Link href="/" className="btn-ghost text-sm">
        ← Volver
      </Link>
      <h1 className="mt-6 font-display text-4xl font-extrabold">
        🏆{" "}
        <span className="bg-gradient-to-r from-neon-yellow to-neon-orange bg-clip-text text-transparent">
          Ranking
        </span>
      </h1>
      <p className="mt-1 text-white/70">Mejores puntuaciones guardadas en este navegador.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {collections.map((c) => (
          <button
            key={c.slug}
            onClick={() => setSelected(c.slug)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              selected === c.slug
                ? "bg-gradient-to-r from-neon-pink to-neon-purple text-white shadow-neon-pink"
                : "bg-white/10 text-white/80 hover:bg-white/20"
            }`}
          >
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      <div className="mt-6 card-glass">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">
            {current ? `${current.emoji} ${current.name}` : "Selecciona una colección"}
          </h2>
        </div>

        {scores.length === 0 ? (
          <p className="py-6 text-center text-white/60">
            Todavía no hay puntuaciones aquí. ¡Sé el primero!
          </p>
        ) : (
          <ol className="space-y-2">
            {scores.map((s, i) => (
              <li
                key={i}
                className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3"
              >
                <span className="w-6 text-center font-display text-xl font-bold">
                  {i + 1}
                </span>
                <span className="text-2xl">{s.emoji}</span>
                <span className="flex-1 truncate font-bold">{s.name}</span>
                {s.won && <span title="Ganó">🏆</span>}
                <span className="font-display text-lg font-extrabold text-neon-yellow">
                  {s.score.toLocaleString()}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </main>
  );
}
