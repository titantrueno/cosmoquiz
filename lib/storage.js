"use client";

// Claves en localStorage
const HS_KEY = "cosmoquiz_highscores_v1";
const BADGES_KEY = "cosmoquiz_badges_v1";
const PROFILE_KEY = "cosmoquiz_profile_v1";

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJSON(key, fallback) {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota u otro fallo: ignoramos.
  }
}

// ---- Perfil jugador ----
export function getProfile() {
  return readJSON(PROFILE_KEY, null);
}
export function saveProfile(profile) {
  writeJSON(PROFILE_KEY, profile);
}

// ---- Highscores por colección ----
export function getHighscores(collectionSlug) {
  const all = readJSON(HS_KEY, {});
  return all[collectionSlug] || [];
}

export function getAllHighscores() {
  return readJSON(HS_KEY, {});
}

export function addHighscore(collectionSlug, entry) {
  const all = readJSON(HS_KEY, {});
  const list = all[collectionSlug] || [];
  list.push({ ...entry, date: entry.date || Date.now() });
  list.sort((a, b) => b.score - a.score);
  all[collectionSlug] = list.slice(0, 10); // top 10
  writeJSON(HS_KEY, all);
  return all[collectionSlug];
}

export function countWins(collectionSlug) {
  const scores = getHighscores(collectionSlug);
  return scores.filter((s) => s.won).length;
}

// ---- Badges desbloqueados ----
export function getUnlockedBadges() {
  return readJSON(BADGES_KEY, []);
}

/**
 * Recibe un array de badge ids nuevos, los añade a los desbloqueados
 * y devuelve cuáles son NUEVOS (no tenía antes).
 */
export function unlockBadges(ids) {
  const current = new Set(readJSON(BADGES_KEY, []));
  const fresh = [];
  for (const id of ids) {
    if (!current.has(id)) {
      current.add(id);
      fresh.push(id);
    }
  }
  writeJSON(BADGES_KEY, Array.from(current));
  return fresh;
}
