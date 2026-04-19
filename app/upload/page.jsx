"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import Mascot from "@/components/Mascot";
import { validateCollection } from "@/lib/validateCollection";

const EXAMPLE = `{
  "name": "Mi primera misión",
  "emoji": "🧠",
  "color": "pink",
  "questions": [
    {
      "type": "so",
      "category": "Animales",
      "question": "¿Qué animal vive en el mar?",
      "options": ["delfín", "león", "caballo", "gato"],
      "answer": "delfín",
      "explain": "Los delfines son mamíferos marinos."
    },
    {
      "type": "mo",
      "question": "¿Cuáles son frutas? (marca todas)",
      "options": ["manzana", "zanahoria", "plátano", "lechuga"],
      "answer": ["manzana", "plátano"],
      "explain": "La zanahoria y la lechuga son verduras."
    }
  ]
}`;

export default function UploadPage() {
  const router = useRouter();
  const fileRef = useRef(null);
  const [text, setText] = useState("");
  const [filename, setFilename] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverMsg, setServerMsg] = useState(null);

  // Validación en tiempo real del texto introducido
  const parsed = useMemo(() => {
    if (!text.trim()) return null;
    try {
      const data = JSON.parse(text);
      const v = validateCollection(data);
      return { raw: data, ...v };
    } catch (err) {
      return {
        ok: false,
        errors: [`JSON inválido: ${err.message}`],
        warnings: [],
        normalized: null,
      };
    }
  }, [text]);

  function onFiles(fileList) {
    const file = fileList?.[0];
    if (!file) return;
    setFilename(file.name);
    const reader = new FileReader();
    reader.onload = (e) => setText(String(e.target?.result || ""));
    reader.onerror = () =>
      setServerMsg({ type: "error", errors: ["No se pudo leer el archivo."] });
    reader.readAsText(file);
  }

  async function onSave() {
    if (!parsed?.ok) return;
    setSaving(true);
    setServerMsg(null);
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: parsed.normalized }),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerMsg({
          type: "error",
          errors: json.errors || ["Error al guardar"],
        });
      } else {
        setServerMsg({
          type: "ok",
          slug: json.slug,
          name: json.name,
          count: json.count,
        });
        // Volver al inicio transcurrido un instante para que se vea la misión nueva
        setTimeout(() => router.push("/"), 1200);
      }
    } catch (err) {
      setServerMsg({ type: "error", errors: [err.message] });
    } finally {
      setSaving(false);
    }
  }

  function loadExample() {
    setText(EXAMPLE);
    setFilename("ejemplo.json");
  }

  const numQuestions = parsed?.normalized?.questions?.length || 0;
  const canSave = parsed?.ok && !saving;

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 pb-20 pt-10">
      <Link href="/" className="btn-ghost text-sm">
        ← Volver al inicio
      </Link>

      <header className="mt-6 flex flex-col items-center gap-3 text-center">
        <Mascot size={140} state="happy" />
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">
          <span className="bg-gradient-to-r from-neon-pink to-neon-blue bg-clip-text text-transparent">
            Añadir misión
          </span>
        </h1>
        <p className="max-w-xl text-white/80">
          Carga un fichero <code className="rounded bg-white/10 px-1">.json</code> con
          tu propia colección de preguntas. Aparecerá como una misión nueva en
          la pantalla de inicio.
        </p>
      </header>

      {/* Zona de carga */}
      <section className="mt-10 space-y-4">
        <motion.label
          htmlFor="file-input"
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            onFiles(e.dataTransfer.files);
          }}
          animate={{
            scale: dragOver ? 1.02 : 1,
            borderColor: dragOver ? "rgba(255,78,205,0.8)" : "rgba(255,255,255,0.2)",
          }}
          className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed bg-white/5 p-6 text-center transition hover:bg-white/10"
        >
          <div className="text-5xl">📦</div>
          <div className="font-display text-xl font-bold">
            Suelta tu archivo aquí
          </div>
          <div className="text-sm text-white/70">
            o haz clic para seleccionarlo
          </div>
          <input
            id="file-input"
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => onFiles(e.target.files)}
          />
          {filename && (
            <div className="mt-1 rounded-full bg-black/30 px-3 py-1 text-xs">
              📄 {filename}
            </div>
          )}
        </motion.label>

        <div className="flex flex-wrap items-center gap-2 text-sm text-white/70">
          <span>¿No tienes un archivo?</span>
          <button
            type="button"
            onClick={loadExample}
            className="btn-ghost !py-1 !px-3 !text-sm"
          >
            ✨ Cargar ejemplo
          </button>
          <span className="ml-auto">
            <a
              href="/api/collections"
              target="_blank"
              rel="noreferrer"
              className="text-neon-cyan underline"
            >
              Ver colecciones actuales
            </a>
          </span>
        </div>

        {/* Textarea para editar/pegar */}
        <div className="card-glass">
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="json-text" className="font-display font-bold">
              📝 Contenido JSON
            </label>
            {text && (
              <button
                type="button"
                className="text-xs text-white/60 hover:text-white"
                onClick={() => {
                  setText("");
                  setFilename("");
                  if (fileRef.current) fileRef.current.value = "";
                }}
              >
                Limpiar
              </button>
            )}
          </div>
          <textarea
            id="json-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder='Pega aquí el contenido del JSON o arrastra un fichero arriba…'
            className="scroll-thin h-64 w-full resize-y rounded-2xl bg-black/40 p-4 font-mono text-xs text-white/90 outline-none ring-2 ring-transparent focus:ring-neon-pink"
            spellCheck={false}
          />
        </div>
      </section>

      {/* Previsualización */}
      {parsed && (
        <section className="mt-6 space-y-3">
          {parsed.ok ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-glass border-2 border-neon-green/60"
            >
              <div className="flex flex-wrap items-center gap-3">
                <div className="text-5xl">{parsed.normalized.emoji}</div>
                <div className="flex-1 min-w-[180px]">
                  <div className="font-display text-2xl font-bold">
                    {parsed.normalized.name}
                  </div>
                  {parsed.normalized.description && (
                    <div className="text-sm text-white/80">
                      {parsed.normalized.description}
                    </div>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    <Tag>✅ JSON válido</Tag>
                    <Tag>📦 {numQuestions} preguntas</Tag>
                    {countByType(parsed.normalized.questions, "so") > 0 && (
                      <Tag>so: {countByType(parsed.normalized.questions, "so")}</Tag>
                    )}
                    {countByType(parsed.normalized.questions, "mo") > 0 && (
                      <Tag>mo: {countByType(parsed.normalized.questions, "mo")}</Tag>
                    )}
                    {countByType(parsed.normalized.questions, "fill") > 0 && (
                      <Tag>fill: {countByType(parsed.normalized.questions, "fill")}</Tag>
                    )}
                    {numQuestions < 30 && (
                      <Tag warn>
                        ⚠️ Menos de 30 preguntas: se repetirán al barajar
                      </Tag>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="card-glass border-2 border-neon-red/60">
              <div className="font-display text-lg font-bold text-neon-red">
                ❌ Hay {parsed.errors.length} error
                {parsed.errors.length === 1 ? "" : "es"} que corregir
              </div>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-white/85">
                {parsed.errors.slice(0, 10).map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
                {parsed.errors.length > 10 && (
                  <li>…y {parsed.errors.length - 10} más.</li>
                )}
              </ul>
            </div>
          )}

          {parsed.warnings.length > 0 && (
            <div className="card-glass border border-neon-yellow/50 bg-neon-yellow/5">
              <div className="font-display text-sm font-bold text-neon-yellow">
                ⚠️ Avisos (no bloquean)
              </div>
              <ul className="mt-1 list-inside list-disc space-y-1 text-xs text-white/80">
                {parsed.warnings.slice(0, 6).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
                {parsed.warnings.length > 6 && (
                  <li>…y {parsed.warnings.length - 6} más.</li>
                )}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Mensaje del servidor */}
      {serverMsg && (
        <div
          className={`card-glass mt-4 border-2 ${
            serverMsg.type === "ok"
              ? "border-neon-green/60"
              : "border-neon-red/60"
          }`}
        >
          {serverMsg.type === "ok" ? (
            <div>
              <div className="font-display text-xl font-bold text-neon-green">
                🚀 ¡Misión añadida!
              </div>
              <p className="text-sm text-white/85">
                La colección <span className="font-bold">{serverMsg.name}</span>{" "}
                ({serverMsg.count} preguntas) se guardó como{" "}
                <code>{serverMsg.slug}.json</code>. Te llevo al inicio...
              </p>
            </div>
          ) : (
            <div>
              <div className="font-display text-lg font-bold text-neon-red">
                No se pudo guardar
              </div>
              <ul className="mt-1 list-inside list-disc space-y-1 text-sm">
                {serverMsg.errors.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Acciones */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <details className="card-glass max-w-full text-sm">
          <summary className="cursor-pointer font-display font-bold">
            ❓ Ayuda sobre el formato
          </summary>
          <div className="mt-3 space-y-2 text-white/80">
            <p>El JSON tiene esta forma:</p>
            <pre className="scroll-thin overflow-x-auto rounded-xl bg-black/40 p-3 text-xs">
{`{
  "name": "Nombre visible",
  "emoji": "🧠",
  "color": "pink",
  "questions": [
    {
      "type": "so" | "mo" | "fill",
      "category": "opcional",
      "question": "¿Texto de la pregunta?",
      "translation": "traducción opcional (para inglés)",
      "options": ["op1", "op2", "op3", "op4"],
      "answer": "op1"  // o array para tipo "mo"
      "explain": "Explicación que enseña"
    }
  ]
}`}
            </pre>
            <p>Detalles en el <code>README.md</code>.</p>
          </div>
        </details>

        <motion.button
          whileHover={canSave ? { scale: 1.05 } : {}}
          whileTap={canSave ? { scale: 0.95 } : {}}
          disabled={!canSave}
          onClick={onSave}
          className={`btn-primary text-lg ${
            !canSave ? "cursor-not-allowed opacity-50" : ""
          }`}
        >
          {saving ? "Guardando..." : "💾 Guardar misión"}
        </motion.button>
      </div>
    </main>
  );
}

function Tag({ children, warn = false }) {
  return (
    <span
      className={`rounded-full px-2 py-1 ${
        warn
          ? "bg-neon-yellow/20 text-neon-yellow"
          : "bg-white/10 text-white/85"
      }`}
    >
      {children}
    </span>
  );
}

function countByType(qs, t) {
  return qs.filter((q) => q.type === t).length;
}
