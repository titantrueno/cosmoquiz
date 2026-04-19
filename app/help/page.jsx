import Link from "next/link";
import Mascot from "@/components/Mascot";

export default function HelpPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 pb-20 pt-10">
      <Link href="/" className="btn-ghost text-sm">
        ← Volver
      </Link>

      <div className="mt-6 flex flex-col items-center text-center">
        <Mascot size={140} state="happy" />
        <h1 className="mt-3 font-display text-4xl font-extrabold">
          <span className="bg-gradient-to-r from-neon-pink to-neon-blue bg-clip-text text-transparent">
            Cómo jugar
          </span>
        </h1>
      </div>

      <div className="mt-8 space-y-4">
        <Rule emoji="🧑‍🚀" title="Crea tu piloto">
          Pon tu nombre y elige un emoji que te represente antes de despegar.
        </Rule>
        <Rule emoji="🎯" title="30 preguntas por partida">
          Cada misión son 30 preguntas elegidas al azar de la colección.
        </Rule>
        <Rule emoji="❤️" title="Tienes 3 vidas">
          Si fallas pierdes una vida. Si te quedas sin vidas, vuelves a la Tierra.
        </Rule>
        <Rule emoji="⭐" title="100 puntos por acierto">
          ¡Y si aciertas varias seguidas consigues bonus por racha!
        </Rule>
        <Rule emoji="💫" title="Cada 1000 puntos, vida extra">
          Acumula puntos para ganar vidas extra (hasta 5).
        </Rule>
        <Rule emoji="🏆" title="Gana insignias">
          Acertar rachas, ganar partidas y mejorar tu puntuación te desbloquea
          medallas que se guardan en tu navegador.
        </Rule>
        <Rule emoji="❓" title="Tipos de pregunta">
          <span className="font-bold">Una opción</span>: elige la respuesta
          correcta.{" "}
          <span className="font-bold">Varias opciones</span>: marca TODAS las
          correctas. <span className="font-bold">Completar</span>: rellena el
          hueco eligiendo la palabra que falta.
        </Rule>
      </div>

      <div className="mt-10 text-center">
        <Link href="/" className="btn-primary">
          ¡A jugar! 🚀
        </Link>
      </div>
    </main>
  );
}

function Rule({ emoji, title, children }) {
  return (
    <div className="card-glass flex items-start gap-4">
      <div className="text-3xl">{emoji}</div>
      <div>
        <h3 className="font-display text-xl font-bold">{title}</h3>
        <p className="text-white/80">{children}</p>
      </div>
    </div>
  );
}
