"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import Hud from "@/components/Hud";
import QuestionCard from "@/components/QuestionCard";
import Mascot from "@/components/Mascot";
import {
  GAME_CONFIG,
  isAnswerCorrect,
  livesEarned,
  pickQuestions,
  scoreForAnswer,
} from "@/lib/game";
import { getProfile } from "@/lib/storage";

export default function PlayPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [collection, setCollection] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState(null);

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(GAME_CONFIG.startLives);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Fase: "ask" | "feedback"
  const [phase, setPhase] = useState("ask");
  const [lastAnswer, setLastAnswer] = useState(null);
  const [lastCorrect, setLastCorrect] = useState(null);
  const [pointsDelta, setPointsDelta] = useState(0);
  const [livesDelta, setLivesDelta] = useState(0);
  const [mascotState, setMascotState] = useState("idle");

  // flag para garantizar que solo persistimos una vez al terminar
  const finishedRef = useRef(false);

  // Carga perfil + colección
  useEffect(() => {
    const p = getProfile();
    if (!p) {
      router.replace(`/setup/${slug}`);
      return;
    }
    setProfile(p);
  }, [router, slug]);

  useEffect(() => {
    if (!profile) return;
    let cancel = false;
    fetch(`/api/collections/${slug}`)
      .then((r) => {
        if (!r.ok) throw new Error("Colección no encontrada");
        return r.json();
      })
      .then((data) => {
        if (cancel) return;
        setCollection({
          slug: data.slug,
          name: data.name,
          emoji: data.emoji,
        });
        const pool = data.questions || [];
        setQuestions(pickQuestions(pool, GAME_CONFIG.totalQuestions));
      })
      .catch((err) => !cancel && setError(err.message));
    return () => {
      cancel = true;
    };
  }, [profile, slug]);

  const current = questions[index];

  const finishGame = useCallback(
    (won, finalLives, finalScore, finalCorrect, finalMaxStreak) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const payload = {
        collectionSlug: slug,
        collectionName: collection?.name || slug,
        collectionEmoji: collection?.emoji || "📚",
        player: profile,
        score: finalScore,
        livesLeft: finalLives,
        correct: finalCorrect,
        total: GAME_CONFIG.totalQuestions,
        maxStreak: finalMaxStreak,
        won,
        at: Date.now(),
      };
      try {
        sessionStorage.setItem("cosmoquiz_last_result", JSON.stringify(payload));
      } catch {}
      router.replace(`/result?status=${won ? "won" : "lost"}`);
    },
    [router, slug, collection, profile]
  );

  function handleAnswer(userAnswer) {
    if (phase !== "ask" || !current) return;
    const correct = isAnswerCorrect(current, userAnswer);

    let newStreak = streak;
    let newMaxStreak = maxStreak;
    let newScore = score;
    let newLives = lives;
    let newCorrectCount = correctCount;
    let pts = 0;
    let livesGain = 0;

    if (correct) {
      newStreak = streak + 1;
      newMaxStreak = Math.max(maxStreak, newStreak);
      pts = scoreForAnswer(newStreak);
      newScore = score + pts;
      livesGain = livesEarned(score, newScore);
      newLives = Math.min(GAME_CONFIG.maxLives, lives + livesGain);
      newCorrectCount = correctCount + 1;
      setMascotState("happy");
    } else {
      newStreak = 0;
      newLives = Math.max(0, lives - 1);
      setMascotState("sad");
    }

    setStreak(newStreak);
    setMaxStreak(newMaxStreak);
    setScore(newScore);
    setLives(newLives);
    setCorrectCount(newCorrectCount);
    setPointsDelta(pts);
    setLivesDelta(livesGain);
    setLastAnswer(userAnswer);
    setLastCorrect(correct);
    setPhase("feedback");
  }

  function handleNext() {
    // tras feedback, avanzar o terminar
    const nextIndex = index + 1;
    if (lives <= 0) {
      finishGame(false, lives, score, correctCount, maxStreak);
      return;
    }
    if (nextIndex >= GAME_CONFIG.totalQuestions) {
      finishGame(true, lives, score, correctCount, maxStreak);
      return;
    }
    setIndex(nextIndex);
    setPhase("ask");
    setLastAnswer(null);
    setLastCorrect(null);
    setPointsDelta(0);
    setLivesDelta(0);
    setMascotState("idle");
  }

  // ---- Render ----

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

  if (!profile || !collection || questions.length === 0) {
    return (
      <Wrapper>
        <div className="flex flex-col items-center justify-center gap-4 py-20">
          <Mascot size={140} state="idle" />
          <p className="font-display text-xl">Cargando tu misión...</p>
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <Hud
        lives={lives}
        score={score}
        streak={streak}
        questionIndex={index}
        totalQuestions={GAME_CONFIG.totalQuestions}
        player={profile}
      />

      {/* Feedback popups */}
      <AnimatePresence>
        {phase === "feedback" && pointsDelta > 0 && (
          <motion.div
            key="pts"
            initial={{ y: -30, opacity: 0, scale: 0.6 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -10, opacity: 0 }}
            className="pointer-events-none fixed left-1/2 top-24 z-40 -translate-x-1/2 rounded-full bg-gradient-to-r from-neon-yellow to-neon-orange px-5 py-2 font-display text-2xl font-extrabold text-space-900 shadow-neon-yellow"
          >
            +{pointsDelta} pts
          </motion.div>
        )}
        {phase === "feedback" && livesDelta > 0 && (
          <motion.div
            key="life"
            initial={{ y: -60, opacity: 0, scale: 0.6 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ delay: 0.2 }}
            className="pointer-events-none fixed left-1/2 top-40 z-40 -translate-x-1/2 rounded-full bg-gradient-to-r from-neon-pink to-neon-red px-5 py-2 font-display text-xl font-extrabold shadow-neon-pink"
          >
            ❤️ ¡Vida extra!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tarjeta pregunta */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          <QuestionCard
            key={index}
            question={current}
            disabled={phase === "feedback"}
            userAnswer={lastAnswer}
            onSubmit={handleAnswer}
          />
        </AnimatePresence>
      </div>

      {/* Panel feedback */}
      <AnimatePresence>
        {phase === "feedback" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mt-4 card-glass border-2 ${
              lastCorrect ? "border-neon-green/60" : "border-neon-red/60"
            }`}
          >
            <div className="flex items-start gap-4">
              <Mascot size={100} state={mascotState} />
              <div className="flex-1">
                <div className="font-display text-2xl font-extrabold">
                  {lastCorrect ? "¡Genial! 🎉" : "Casi... 💫"}
                </div>
                {!lastCorrect && (
                  <div className="mt-1 text-white/80">
                    Respuesta correcta:{" "}
                    <span className="font-bold text-neon-green">
                      {Array.isArray(current.answer)
                        ? current.answer.join(", ")
                        : current.answer}
                    </span>
                  </div>
                )}
                {current.explain && (
                  <p className="mt-2 text-white/80">
                    <span className="mr-1">🧠</span>
                    {current.explain}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-end">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNext}
                className="btn-secondary text-lg"
              >
                {index + 1 >= GAME_CONFIG.totalQuestions || lives <= 0
                  ? "Ver resultado"
                  : "Siguiente →"}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Wrapper>
  );
}

function Wrapper({ children }) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 pb-20 pt-6">
      {children}
    </main>
  );
}
