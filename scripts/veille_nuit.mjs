#!/usr/bin/env node
/**
 * Script autonome de veille nocturne — VoteAveugle 2027
 * Node.js 20+ natif, zéro dépendance npm.
 *
 * Modes :
 *   node scripts/veille_nuit.mjs                   -> interroge Gemini, dédoublonne, écrit CSV/JSON, exporte GITHUB_OUTPUT
 *   node scripts/veille_nuit.mjs --mark-processed  -> archive data/veille_a_traiter.json dans data/archives/ et vide la file
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const DATA_DIR = path.join(ROOT, 'data');
const ARCHIVES_DIR = path.join(DATA_DIR, 'archives');
const CSV_PATH = path.join(DATA_DIR, 'veille_candidats.csv');
const STATE_PATH = path.join(DATA_DIR, 'veille_fetched_state.json');
const QUEUE_PATH = path.join(DATA_DIR, 'veille_a_traiter.json');
const INCOMING_DIR = path.resolve(ROOT, '..', 'rapports-veille', 'entrantes');

function loadEnvLocal() {
  const envPath = path.join(ROOT, '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = val;
  }
}

loadEnvLocal();

const CSV_COLUMNS = [
  'section',
  'id_ou_candidat',
  'type_ou_theme',
  'titre_ou_sujet',
  'detail_vie_quotidienne',
  'detail_programmes_lois',
  'options_ou_candidats',
  'impact_quiz',
  'source_date',
  'source_url',
];

function ensureDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(ARCHIVES_DIR, { recursive: true });
}

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function csvEscape(val) {
  const s = val == null ? '' : String(val).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function appendRowsToCsv(rows) {
  const exists = fs.existsSync(CSV_PATH) && fs.statSync(CSV_PATH).size > 0;
  let content = exists ? '' : CSV_COLUMNS.join(',') + '\r\n';
  for (const row of rows) {
    content += CSV_COLUMNS.map((k) => csvEscape(row[k] ?? '')).join(',') + '\r\n';
  }
  fs.appendFileSync(CSV_PATH, content, 'utf8');
}

function fingerprint(entry) {
  const norm = [
    entry.section,
    entry.id_ou_candidat,
    entry.type_ou_theme,
    entry.titre_ou_sujet,
    entry.source_date,
    entry.source_url,
  ]
    .map((v) => String(v ?? '').trim().toLowerCase())
    .join('|');
  return crypto.createHash('sha256').update(norm, 'utf8').digest('hex');
}

function setGithubOutput(key, value) {
  const outFile = process.env.GITHUB_OUTPUT;
  const line = `${key}=${value}\n`;
  if (outFile) {
    fs.appendFileSync(outFile, line, 'utf8');
  }
  console.log(`[output] ${key}=${value}`);
}

function todayIsoParis() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function markProcessed() {
  ensureDirs();
  const queue = readJson(QUEUE_PATH, []);
  if (!Array.isArray(queue) || queue.length === 0) {
    console.log('File data/veille_a_traiter.json déjà vide.');
    return;
  }
  const dateStr = todayIsoParis();
  let archivePath = path.join(ARCHIVES_DIR, `veille_${dateStr}.json`);
  if (fs.existsSync(archivePath)) {
    const existing = readJson(archivePath, []);
    const merged = Array.isArray(existing) ? existing.concat(queue) : queue;
    writeJson(archivePath, merged);
  } else {
    writeJson(archivePath, queue);
  }
  writeJson(QUEUE_PATH, []);
  console.log(`Archivé ${queue.length} entrée(s) dans ${path.relative(ROOT, archivePath)} et file vidée.`);
}

function extractJsonArray(text) {
  const trimmed = String(text || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    const parsed = JSON.parse(candidate);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    const start = candidate.indexOf('[');
    const end = candidate.lastIndexOf(']');
    if (start !== -1 && end > start) {
      const parsed = JSON.parse(candidate.slice(start, end + 1));
      if (Array.isArray(parsed)) return parsed;
    }
  }
  throw new Error('Réponse Gemini invalide : impossible d’extraire un tableau JSON.');
}

function validateEntry(entry) {
  if (!entry || typeof entry !== 'object') return false;
  for (const col of CSV_COLUMNS) {
    if (!(col in entry)) return false;
  }
  if (String(entry.section).trim() === 'no_change_check') return false;
  const url = String(entry.source_url || '').trim();
  if (!/^https?:\/\/\S+$/i.test(url)) return false;
  if (!String(entry.titre_ou_sujet || '').trim()) return false;
  return true;
}

async function runFetch() {
  ensureDirs();

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Variable d’environnement GEMINI_API_KEY manquante.');
  }
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const dateStr = todayIsoParis();

  const prompt = [
    `Date du jour : ${dateStr} (Europe/Paris).`,
    `Réalise une veille factuelle stricte des DERNIÈRES 24 HEURES sur la présidentielle française 2027 pour VoteAveugle 2027.`,
    `Périmètre :`,
    `- Les 13 candidats déclarés : Nathalie Arthaud, François Asselineau, Gabriel Attal, Nicolas Dupont-Aignan, Raphaël Glucksmann, Marine Le Pen, David Lisnard, Jean-Luc Mélenchon, Édouard Philippe, Bruno Retailleau, Fabien Roussel, Dominique de Villepin, Éric Zemmour.`,
    `- Watchlist : Natacha Polony (Nous sommes la France), Teddy Riner (Sans étiquette).`,
    `- Contexte officiel : calendrier électoral Élysée (11 et 25 avril 2027, parrainages jusqu'au 5 mars 2027), décisions Conseil constitutionnel (dont PLF 2027 n° 2026-919 DC), INSEE, ARCOM, Code électoral.`,
    ``,
    `Règles impératives :`,
    `- UNIQUEMENT des faits nouveaux vérifiés publiés dans les dernières 24h avec URL réelle et vérifiable.`,
    `- Aucune invention, aucune extrapolation, aucun terme interdit par la loi du 19 juillet 1977.`,
    `- Réponds EXCLUSIVEMENT par un tableau JSON pur (sans texte avant ni après).`,
    `- Si aucune nouveauté vérifiée n'est trouvée, réponds exactement : []`,
    `- Sinon, chaque objet du tableau DOIT contenir ces 10 clés exactes :`,
    JSON.stringify(CSV_COLUMNS),
  ].join('\n');

  const generationConfig = {
    temperature: 0.2,
    maxOutputTokens: 8192,
  };
  if (model.startsWith('gemini-4-')) {
    generationConfig.thinkingConfig = { thinkingLevel: 'HIGH' };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig,
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Erreur API Gemini (${resp.status}) : ${errText.slice(0, 600)}`);
  }

  const payload = await resp.json();
  const parts = payload?.candidates?.[0]?.content?.parts || [];
  const textParts = parts
    .filter((p) => p && !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('\n')
    .trim();

  if (!textParts) {
    console.log('Aucun texte utile retourné par Gemini.');
    setGithubOutput('HAS_CHANGES', 'false');
    setGithubOutput('ADDED_COUNT', '0');
    return;
  }

  const rawEntries = extractJsonArray(textParts);
  const state = readJson(STATE_PATH, { seen_hashes: [], last_run_at: null });
  const seenSet = new Set(Array.isArray(state.seen_hashes) ? state.seen_hashes : []);
  const queue = readJson(QUEUE_PATH, []);
  const added = [];

  for (const raw of rawEntries) {
    if (!validateEntry(raw)) continue;
    const clean = {};
    for (const k of CSV_COLUMNS) {
      clean[k] = String(raw[k] ?? '').trim();
    }
    const h = fingerprint(clean);
    if (seenSet.has(h)) continue;
    seenSet.add(h);
    added.push(clean);
  }

  state.seen_hashes = Array.from(seenSet);
  state.last_run_at = new Date().toISOString();
  writeJson(STATE_PATH, state);

  if (added.length > 0) {
    appendRowsToCsv(added);
    fs.mkdirSync(INCOMING_DIR, { recursive: true });
    const dailyCsvPath = path.join(INCOMING_DIR, `VoteAveugle 2027 — Veille ${dateStr}.csv`);
    let dailyCsv = CSV_COLUMNS.join(',') + '\r\n';
    for (const row of added) {
      dailyCsv += CSV_COLUMNS.map((k) => csvEscape(row[k] ?? '')).join(',') + '\r\n';
    }
    fs.writeFileSync(dailyCsvPath, dailyCsv, 'utf8');
    const updatedQueue = Array.isArray(queue) ? queue.concat(added) : added;
    writeJson(QUEUE_PATH, updatedQueue);
    setGithubOutput('HAS_CHANGES', 'true');
    setGithubOutput('ADDED_COUNT', String(added.length));
    console.log(`${added.length} nouvelle(s) entrée(s) ajoutée(s) à data/veille_candidats.csv, ${dailyCsvPath} et data/veille_a_traiter.json.`);
  } else {
    setGithubOutput('HAS_CHANGES', 'false');
    setGithubOutput('ADDED_COUNT', '0');
    console.log('Aucune nouvelle entrée unique détectée.');
  }
}

if (process.argv.includes('--mark-processed')) {
  markProcessed();
} else {
  runFetch().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
