import Link from "next/link";
import { listCollections } from "@/lib/questions";
import CollectionCard from "@/components/CollectionCard";
import Mascot from "@/components/Mascot";

// Siempre leer la carpeta questions/ al renderizar.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const collections = await listCollections();

  return (
    <main className="relative mx-auto min-h-screen w-full max-w-5xl px-4 pb-20 pt-10 sm:pt-16">
      {/* Cabecera */}
      <header className="flex flex-col items-center gap-4 text-center">
        <Mascot size={180} state="happy" />
        <h1 className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
          <span className="bg-gradient-to-r from-neon-pink via-neon-purple to-neon-blue bg-clip-text text-transparent">
            CosmoQuiz
          </span>
        </h1>
        <p className="max-w-xl text-lg text-white/80">
          ¡Prepárate para un viaje por la galaxia del saber! Responde preguntas,
          gana estrellas y descubre nuevos planetas del conocimiento 🚀
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-white/70">
          <span className="rounded-full bg-white/10 px-3 py-1">❤️ 3 vidas</span>
          <span className="rounded-full bg-white/10 px-3 py-1">⭐ 100 pts por acierto</span>
          <span className="rounded-full bg-white/10 px-3 py-1">🎯 30 preguntas</span>
          <span className="rounded-full bg-white/10 px-3 py-1">💫 cada 1000 pts, +1 vida</span>
        </div>
      </header>

      {/* Colecciones */}
      <section className="mt-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-white/90">
            Elige tu misión
          </h2>
          <Link
            href="/upload"
            className="btn-secondary !py-2 !px-4 !text-base"
          >
            ➕ Añadir misión
          </Link>
        </div>

        {collections.length === 0 ? (
          <div className="card-glass text-center">
            <p className="mb-3 text-lg">
              No he encontrado ninguna colección de preguntas 🫥
            </p>
            <p className="text-sm text-white/70">
              Añade una desde el botón{" "}
              <span className="font-bold">➕ Añadir misión</span> o copia
              ficheros JSON en la carpeta{" "}
              <code className="rounded bg-white/10 px-1 py-0.5">questions/</code>.
            </p>
            <Link href="/upload" className="btn-primary mt-4 inline-flex">
              ➕ Añadir mi primera misión
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {collections.map((c, i) => (
              <CollectionCard key={c.slug} collection={c} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Accesos rápidos */}
      <section className="mt-12 flex flex-wrap justify-center gap-3">
        <Link href="/upload" className="btn-ghost">
          ➕ Añadir misión
        </Link>
        <Link href="/highscores" className="btn-ghost">
          🏆 Ranking
        </Link>
        <Link href="/badges" className="btn-ghost">
          🏅 Mis logros
        </Link>
        <Link href="/help" className="btn-ghost">
          ❓ Cómo jugar
        </Link>
      </section>

      <footer className="mt-16 text-center text-xs text-white/50">
        Hecho con 💜 para pequeños astronautas curiosos.
      </footer>
    </main>
  );
}
