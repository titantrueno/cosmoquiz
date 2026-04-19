import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { loadCollection } from "@/lib/questions";
import { makeSlug } from "@/lib/validateCollection";

export const dynamic = "force-dynamic";

const QUESTIONS_DIR = path.join(process.cwd(), "questions");

export async function GET(_request, { params }) {
  try {
    const collection = await loadCollection(params.slug);
    return NextResponse.json(collection);
  } catch (err) {
    if (err.code === "ENOENT") {
      return NextResponse.json(
        { error: `Colección "${params.slug}" no encontrada` },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: err.message || "Error cargando colección" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  // Sanitizamos el slug por si alguien intenta un path traversal
  const safe = makeSlug(params.slug);
  if (!safe || safe !== params.slug) {
    return NextResponse.json({ error: "Slug no válido." }, { status: 400 });
  }
  const target = path.join(QUESTIONS_DIR, `${safe}.json`);
  const resolved = path.resolve(target);
  if (!resolved.startsWith(path.resolve(QUESTIONS_DIR) + path.sep)) {
    return NextResponse.json({ error: "Slug no permitido." }, { status: 400 });
  }
  try {
    await fs.unlink(target);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err.code === "ENOENT") {
      return NextResponse.json(
        { error: "Colección no encontrada" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: err.message || "No se pudo borrar" },
      { status: 500 }
    );
  }
}
