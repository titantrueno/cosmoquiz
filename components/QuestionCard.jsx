"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

const OPTION_COLORS = [
  "from-neon-pink to-neon-purple",
  "from-neon-blue to-neon-cyan",
  "from-neon-yellow to-neon-orange",
  "from-neon-green to-neon-cyan",
];

/**
 * Presenta una pregunta.
 *
 * Props:
 *  - question: {type, question, translation?, options, answer, category?}
 *  - disabled: si true, solo lectura (fase de feedback)
 *  - correctAnswer: cuando disabled=true, muestra visualmente la respuesta correcta.
 *  - onSubmit(userAnswer): se llama cuando el usuario envía su respuesta.
 */
export default function QuestionCard({
  question,
  disabled = false,
  userAnswer,
  onSubmit,
}) {
  const [selected, setSelected] = useState(() =>
    question.type === "mo" ? [] : null
  );
  const [showTranslation, setShowTranslation] = useState(false);

  // reset cada vez que cambie la pregunta
  useEffect(() => {
    setSelected(question.type === "mo" ? [] : null);
    setShowTranslation(false);
  }, [question]);

  const canSubmit = useMemo(() => {
    if (disabled) return false;
    if (question.type === "mo") return (selected || []).length > 0;
    return !!selected;
  }, [selected, disabled, question.type]);

  function toggle(option) {
    if (disabled) return;
    if (question.type === "mo") {
      setSelected((prev) =>
        prev.includes(option)
          ? prev.filter((v) => v !== option)
          : [...prev, option]
      );
    } else {
      setSelected(option);
    }
  }

  function submit() {
    if (!canSubmit) return;
    onSubmit(selected);
  }

  const correct = disabled ? toArray(question.answer) : [];
  const chosen = disabled ? toArray(userAnswer) : [];

  const typeLabel = {
    so: "Una sola respuesta",
    mo: "Varias respuestas",
    fill: "Completa el hueco",
  }[question.type] || "Pregunta";

  return (
    <motion.div
      key={question.question}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="card-glass"
    >
      {/* Etiquetas */}
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-white/15 px-3 py-1 font-bold uppercase tracking-wider">
          {typeLabel}
        </span>
        {question.category && (
          <span className="rounded-full bg-white/10 px-3 py-1">
            {question.category}
          </span>
        )}
      </div>

      {/* Pregunta */}
      <h2 className="font-display text-2xl font-extrabold leading-snug sm:text-3xl">
        {question.question}
      </h2>

      {/* Traducción */}
      {question.translation && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowTranslation((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white/80 hover:bg-white/20"
          >
            {showTranslation ? "🙈 Ocultar pista" : "🇪🇸 Ver en español"}
          </button>
          <AnimatePresence>
            {showTranslation && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 text-white/80 italic"
              >
                {question.translation}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Opciones */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {question.options.map((opt, i) => {
          const isChosen = question.type === "mo"
            ? (selected || []).includes(opt)
            : selected === opt;
          const showCorrect = disabled && correct.includes(opt);
          const showWrong =
            disabled && chosen.includes(opt) && !correct.includes(opt);

          const baseGradient = OPTION_COLORS[i % OPTION_COLORS.length];
          return (
            <motion.button
              type="button"
              key={opt}
              disabled={disabled}
              whileHover={!disabled ? { scale: 1.02, y: -2 } : {}}
              whileTap={!disabled ? { scale: 0.97 } : {}}
              onClick={() => toggle(opt)}
              className={[
                "relative overflow-hidden rounded-2xl p-4 text-left font-bold shadow-pop transition",
                "bg-gradient-to-br",
                showCorrect
                  ? "from-neon-green to-neon-cyan ring-4 ring-white"
                  : showWrong
                  ? "from-neon-red to-neon-pink ring-4 ring-white/70"
                  : isChosen
                  ? `${baseGradient} ring-4 ring-white/70`
                  : `${baseGradient} opacity-90 hover:opacity-100`,
              ].join(" ")}
            >
              <span className="mr-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/25 font-display text-lg">
                {String.fromCharCode(65 + i)}
              </span>
              <span className="align-middle text-lg text-white">{opt}</span>
              {showCorrect && (
                <span className="absolute right-3 top-3 text-2xl">✅</span>
              )}
              {showWrong && (
                <span className="absolute right-3 top-3 text-2xl">❌</span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Acción */}
      {!disabled && (
        <div className="mt-6 flex items-center justify-between gap-3">
          <p className="text-sm text-white/60">
            {question.type === "mo"
              ? "Marca todas las correctas y pulsa responder."
              : "Elige una opción."}
          </p>
          <button
            onClick={submit}
            disabled={!canSubmit}
            className={`btn-primary ${!canSubmit ? "cursor-not-allowed opacity-50" : ""}`}
          >
            Responder
          </button>
        </div>
      )}
    </motion.div>
  );
}

function toArray(v) {
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
}
