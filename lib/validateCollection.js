// Validación pura (sin dependencias de Node ni React) de una colección de preguntas.
// Se usa tanto en el cliente (para mostrar errores en tiempo real) como en el servidor
// (antes de escribir el fichero).

const VALID_TYPES = new Set(["mo", "so", "fill"]);
const VALID_COLORS = new Set([
  "pink",
  "purple",
  "blue",
  "cyan",
  "green",
  "yellow",
  "orange",
  "red",
]);

/**
 * Convierte un texto arbitrario en un slug seguro para nombre de archivo.
 * Ej: "¡Mi primera colección!" → "mi-primera-coleccion"
 */
export function makeSlug(input) {
  return String(input || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // quita acentos
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/**
 * Valida la estructura de una colección.
 * Devuelve { ok, errors, warnings, normalized } donde:
 *  - ok: boolean
 *  - errors: array de strings (bloqueantes)
 *  - warnings: array de strings (no bloqueantes)
 *  - normalized: objeto "limpio" listo para guardar (si ok)
 */
export function validateCollection(input, options = {}) {
  const errors = [];
  const warnings = [];

  if (input == null || typeof input !== "object") {
    return {
      ok: false,
      errors: ["El JSON debe ser un objeto o una lista de preguntas."],
      warnings: [],
      normalized: null,
    };
  }

  // Permitimos dos formas: {questions: [...]} o directamente [...]
  let questions;
  let meta = {};
  if (Array.isArray(input)) {
    questions = input;
  } else if (Array.isArray(input.questions)) {
    questions = input.questions;
    meta = input;
  } else {
    return {
      ok: false,
      errors: [
        'Falta el campo "questions" (array). El JSON debe tener la forma {"questions": [...]} o ser un array directamente.',
      ],
      warnings: [],
      normalized: null,
    };
  }

  if (questions.length === 0) {
    errors.push("La colección no tiene ninguna pregunta.");
  }

  const seen = new Set();
  const cleanedQuestions = [];

  questions.forEach((q, i) => {
    const where = `Pregunta ${i + 1}`;
    if (q == null || typeof q !== "object") {
      errors.push(`${where}: debe ser un objeto.`);
      return;
    }
    const { type, question, options: opts, answer } = q;
    if (!type || !VALID_TYPES.has(type)) {
      errors.push(
        `${where}: "type" debe ser uno de "so", "mo" o "fill". Recibido: ${JSON.stringify(type)}`
      );
    }
    if (!question || typeof question !== "string") {
      errors.push(`${where}: falta el texto de la pregunta ("question").`);
    }
    if (!Array.isArray(opts) || opts.length < 2) {
      errors.push(`${where}: "options" debe ser un array con al menos 2 elementos.`);
    } else if (opts.some((o) => typeof o !== "string" || !o.trim())) {
      errors.push(`${where}: todas las opciones deben ser strings no vacíos.`);
    }
    if (answer == null) {
      errors.push(`${where}: falta "answer".`);
    } else if (type === "mo") {
      if (!Array.isArray(answer) || answer.length === 0) {
        errors.push(
          `${where}: en preguntas tipo "mo" la respuesta debe ser un array con al menos un elemento.`
        );
      } else if (Array.isArray(opts)) {
        const notFound = answer.filter((a) => !opts.includes(a));
        if (notFound.length) {
          errors.push(
            `${where}: alguna respuesta no está en las opciones → ${JSON.stringify(notFound)}`
          );
        }
      }
    } else {
      // so o fill: respuesta única (string) o array para aceptar variantes
      const answers = Array.isArray(answer) ? answer : [answer];
      if (answers.some((a) => typeof a !== "string")) {
        errors.push(`${where}: la respuesta debe ser un string (o array de strings).`);
      } else if (Array.isArray(opts)) {
        const notFound = answers.filter((a) => !opts.includes(a));
        if (notFound.length) {
          errors.push(
            `${where}: la respuesta no está en las opciones → ${JSON.stringify(notFound)}`
          );
        }
      }
    }
    if (q.translation != null && typeof q.translation !== "string") {
      warnings.push(`${where}: "translation" debería ser texto. Se ignora.`);
      q.translation = undefined;
    }
    if (!q.explain) {
      warnings.push(`${where}: no tiene "explain". Los niños aprenden menos sin explicación.`);
    }

    // Detectar duplicados por texto
    if (question) {
      const key = String(question).trim().toLowerCase();
      if (seen.has(key)) {
        warnings.push(`${where}: hay otra pregunta con el mismo texto.`);
      }
      seen.add(key);
    }

    cleanedQuestions.push({
      type,
      category: typeof q.category === "string" ? q.category : undefined,
      question,
      translation: typeof q.translation === "string" ? q.translation : undefined,
      options: opts,
      answer,
      explain: typeof q.explain === "string" ? q.explain : undefined,
    });
  });

  // Metadatos
  const name =
    typeof meta.name === "string" && meta.name.trim()
      ? meta.name.trim()
      : options.fallbackName || "Colección nueva";
  const description =
    typeof meta.description === "string" ? meta.description.trim() : "";
  const emoji = typeof meta.emoji === "string" ? meta.emoji.slice(0, 4) : "📚";
  const color =
    typeof meta.color === "string" && VALID_COLORS.has(meta.color)
      ? meta.color
      : "purple";

  const normalized = {
    name,
    description,
    emoji,
    color,
    questions: cleanedQuestions.map((q) => {
      // eliminar claves undefined para que el JSON quede limpio
      const out = {};
      for (const k of Object.keys(q)) {
        if (q[k] !== undefined) out[k] = q[k];
      }
      return out;
    }),
  };

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    normalized: errors.length === 0 ? normalized : null,
  };
}

export const VALID_COLORS_LIST = Array.from(VALID_COLORS);
