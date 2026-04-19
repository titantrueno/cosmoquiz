import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { listCollections } from "@/lib/questions";
import { makeSlug, validateCollection } from "@/lib/validateCollection";

// Siempre leer del disco (permite añadir colecciones sin reiniciar en dev).
export const dynamic = "force-dynamic";

const QUESTIONS_DIR = path.join(process.cwd(), "questions");

export async function GET() {
  try {
    const collections = await listCollections();
    return NextResponse.json({ collections });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Error listando colecciones" },
      { status: 500 }
    );
  }
}

/**
 * Crea una nueva colección a partir del JSON enviado.
 * Body aceptado:
 *  - { data: <objeto colección>, slug?: string, overwrite?: boolean }
 *  - o directamente el objeto colección (atajo)
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return bad("El cuerpo de la petición no es JSON válido.");
  }

  const data = body && body.data ? body.data : body;
  const requestedSlug = body?.slug;
  const overwrite = body?.overwrite === true;

  const { ok, errors, warnings, normalized } = validateCollection(data);
  if (!ok) {
    return NextResponse.json({ errors, warnings }, { status: 400 });
  }

  // Slug final
  let slug = makeSlug(requestedSlug || normalized.name);
  if (!slug) slug = `coleccion-${Date.now()}`;

  // Asegurar que la carpeta existe
  try {
    await fs.mkdir(QUESTIONS_DIR, { recursive: true });
  } catch (err) {
    return bad(`No se pudo preparar la carpeta: ${err.message}`, 500);
  }

  // Comprobar colisión
  const target = path.join(QUESTIONS_DIR, `${slug}.json`);
  const resolved = path.resolve(target);
  if (!resolved.startsWith(path.resolve(QUESTIONS_DIR) + path.sep)) {
    return bad("Slug no permitido.");
  }

  try {
    await fs.access(target);
    // existe
    if (!overwrite) {
      // generar slug único añadiendo sufijo
      slug = `${slug}-${Date.now().toString(36).slice(-5)}`;
    }
  } catch {
    // no existe, ok
  }

  const finalTarget = path.join(QUESTIONS_DIR, `${slug}.json`);
  try {
    await fs.writeFile(
      finalTarget,
      JSON.stringify(normalized, null, 2) + "\n",
      "utf8"
    );
  } catch (err) {
    return bad(`No se pudo escribir el fichero: ${err.message}`, 500);
  }

  return NextResponse.json(
    {
      slug,
      name: normalized.name,
      count: normalized.questions.length,
      warnings,
    },
    { status: 201 }
  );
}

function bad(message, status = 400) {
  return NextResponse.json({ errors: [message] }, { status });
}
