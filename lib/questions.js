import fs from "node:fs/promises";
import path from "node:path";

const QUESTIONS_DIR = path.join(process.cwd(), "questions");

/**
 * Convierte "english-basic.json" en un slug "english-basic".
 */
function slugFromFilename(filename) {
  return filename.replace(/\.json$/i, "");
}

/**
 * Carga una colección entera desde disco, validando su estructura.
 * Si el JSON no tiene nombre o metadatos, los generamos a partir del nombre de archivo.
 */
export async function loadCollection(slug) {
  const filePath = path.join(QUESTIONS_DIR, `${slug}.json`);
  const raw = await fs.readFile(filePath, "utf8");
  const data = JSON.parse(raw);

  const questions = Array.isArray(data) ? data : data.questions;
  if (!Array.isArray(questions)) {
    throw new Error(
      `La colección ${slug} no tiene un array de preguntas. Revisa el JSON.`
    );
  }

  return {
    slug,
    name: data.name || slug,
    description: data.description || "",
    emoji: data.emoji || "📚",
    color: data.color || "purple",
    questions,
  };
}

/**
 * Lista todas las colecciones disponibles (metadatos + nº de preguntas).
 * No incluye las preguntas en sí para mantener liviana la respuesta.
 */
export async function listCollections() {
  let files = [];
  try {
    files = await fs.readdir(QUESTIONS_DIR);
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }

  const jsonFiles = files.filter((f) => f.toLowerCase().endsWith(".json"));

  const collections = await Promise.all(
    jsonFiles.map(async (file) => {
      try {
        const slug = slugFromFilename(file);
        const col = await loadCollection(slug);
        return {
          slug: col.slug,
          name: col.name,
          description: col.description,
          emoji: col.emoji,
          color: col.color,
          count: col.questions.length,
        };
      } catch (err) {
        // Si un fichero está roto, lo ignoramos pero avisamos por consola.
        console.error(`No se pudo cargar ${file}:`, err.message);
        return null;
      }
    })
  );

  return collections.filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
}
