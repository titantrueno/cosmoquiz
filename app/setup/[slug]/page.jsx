"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { getEmojis } from "@/lib/game";
import { getProfile, saveProfile } from "@/lib/storage";
import Mascot from "@/components/Mascot";

export default function SetupPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [collection, setCollection] = useState(null);
  const [error, setError] = useState(null);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🚀");

  useEffect(() => {
    const p = getProfile();
    if (p) {
      setName(p.name || "");
      setEmoji(p.emoji || "🚀");
    }
  }, []);

  useEffect(() => {
    let cancel = false;
    fetch(`/api/collections/${slug}`)
      .then((r) => {
        if (!r.ok) throw new Error("No se encontró la colección");
        return r.json();
      })
      .then((d) => !cancel && setCollection(d))
      .catch((err) => !cancel && setError(err.message));
    return () => {
      cancel = true;
    };
  }, [slug]);

  function onStart(e) {
    e.preventDefault();
    const trimmed = name.trim().slice(0, 16);
    if (!trimmed) return;
    saveProfile({ name: trimmed, emoji });
    router.push(`/play/${slug}`);
  }

  const emojis = getEmojis();

  if (error) {
    return (
      <Wrapper>
        <div className="card-glass text-center">
          <p className="text-lg">😵 {error}</p>
          <Link href="/" className="btn-primary mt-4">
            Volver
          </Link>
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <Link href="/" className="btn-ghost text-sm">
        ← Cambiar misión
      </Link>

      <header className="mt-6 flex flex-col items-center gap-3 text-center">
        <motion.div
          className="text-7xl"
          animate={{ rotate: [0, -10, 10, 0] }}
          transition={{ repeat: Infinity, duration: 3 }}
        >
          {collection?.emoji || "📚"}
        </motion.div>
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
          {collection?.name || "Cargando misión..."}
        </h1>
        {collection?.description && (
          <p className="max-w-xl text-white/70">{collection.description}</p>
        )}
      </header>

      <form onSubmit={onStart} className="mt-10 space-y-6">
        {/* Nombre */}
        <div className="card-glass">
          <label
            htmlFor="name"
            className="mb-2 block font-display text-lg font-bold"
          >
            1. ¿Cómo te llamas, piloto?
          </label>
          <input
            id="name"
            autoFocus
            maxLength={16}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Javi el Cometa"
            className="w-full rounded-2xl bg-white/10 px-4 py-3 text-xl font-bold placeholder-white/40 outline-none ring-2 ring-transparent transition focus:ring-neon-pink"
          />
          <p className="mt-1 text-xs text-white/50">Máximo 16 caracteres.</p>
        </div>

        {/* Emoji */}
        <div className="card-glass">
          <label className="mb-3 block font-display text-lg font-bold">
            2. Elige un avatar
          </label>
          <div className="flex items-center gap-4">
            <motion.div
              key={emoji}
              initial={{ scale: 0.5, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-neon-pink to-neon-purple text-5xl shadow-neon-pink"
            >
              {emoji}
            </motion.div>
            <p className="text-white/80">
              ¡Hola <span className="font-bold">{name.trim() || "explorador"}</span>
              !
              <br />
              <span className="text-sm text-white/60">
                Tu avatar te acompañará durante la partida.
              </span>
            </p>
          </div>

          <div className="scroll-thin mt-4 grid max-h-48 grid-cols-6 gap-2 overflow-y-auto sm:grid-cols-8">
            {emojis.map((e) => (
              <motion.button
                type="button"
                key={e}
                whileHover={{ scale: 1.15, rotate: 8 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setEmoji(e)}
                className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl transition ${
                  emoji === e
                    ? "bg-gradient-to-br from-neon-pink to-neon-purple shadow-neon-pink"
                    : "bg-white/10 hover:bg-white/20"
                }`}
              >
                {e}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Resumen + botón */}
        <div className="flex flex-col items-center gap-3">
          <Mascot size={120} state="happy" />
          <motion.button
            type="submit"
            disabled={!name.trim()}
            whileHover={{ scale: name.trim() ? 1.05 : 1 }}
            whileTap={{ scale: 0.95 }}
            className={`btn-primary text-xl ${
              !name.trim() ? "cursor-not-allowed opacity-60" : ""
            }`}
          >
            ¡Despegar! 🚀
          </motion.button>
          <p className="text-sm text-white/60">
            {collection
              ? `${collection.questions?.length || collection.count || 0} preguntas disponibles`
              : ""}
          </p>
        </div>
      </form>
    </Wrapper>
  );
}

function Wrapper({ children }) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-4 pb-20 pt-10">
      {children}
    </main>
  );
}
