#!/usr/bin/env node
/**
 * Script autonome de veille nocturne — VoteAveugle 2027
 * Node.js 20+ natif, zéro dépendance npm.
 *
 * Stratégie fiable (0 € / jamais bloqué) :
 *   1. Si GEMINI_API_KEY est définie, tente Gemini (google_search grounding).
 *   2. En cas d'absence de clé OU d'erreur quota/API (429, 404, etc.), bascule
 *      automatiquement sur 4 flux RSS publics français gratuits et officiels :
 *      Vie publique, Franceinfo Politique, Le Monde Politique, Public Sénat.
 *
 * Modes :
 *   node scripts/veille_nuit.mjs                   -> collecte, dédoublonne, écrit CSV/JSON, exporte GITHUB_OUTPUT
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

const RSS_FEEDS = [
  { name: 'Vie publique', url: 'https://www.vie-publique.fr/actualites.xml', section: 'institution' },
  { name: 'Franceinfo Politique', url: 'https://www.francetvinfo.fr/politique.rss', section: 'actualite' },
  { name: 'Le Monde Politique', url: 'https://www.lemonde.fr/politique/rss_full.xml', section: 'actualite' },
  { name: 'Public Sénat', url: 'https://www.publicsenat.fr/feed', section: 'institution' },
];

const CANDIDATES = [
  { id: 'arthaud', match: /arthaud/i, label: 'Nathalie Arthaud' },
  { id: 'asselineau', match: /asselineau/i, label: 'François Asselineau' },
  { id: 'attal', match: /attal/i, label: 'Gabriel Attal' },
  { id: 'dupont_aignan', match: /dupont[- ]aignan/i, label: 'Nicolas Dupont-Aignan' },
  { id: 'glucksmann', match: /glucksmann/i, label: 'Raphaël Glucksmann' },
  { id: 'le_pen', match: /le\s+pen/i, label: 'Marine Le Pen' },
  { id: 'lisnard', match: /lisnard/i, label: 'David Lisnard' },
  { id: 'melenchon', match: /m[eé]lenchon/i, label: 'Jean-Luc Mélenchon' },
  { id: 'philippe', match: /[eé]douard\s+philippe|\bphilippe\b/i, label: 'Édouard Philippe' },
  { id: 'retailleau', match: /retailleau/i, label: 'Bruno Retailleau' },
  { id: 'roussel', match: /roussel/i, label: 'Fabien Roussel' },
  { id: 'villepin', match: /villepin/i, label: 'Dominique de Villepin' },
  { id: 'zemmour', match: /zemmour/i, label: 'Éric Zemmour' },
  { id: 'polony', match: /polony/i, label: 'Natacha Polony (watchlist)' },
  { id: 'riner', match: /teddy\s+riner|\briner\b/i, label: 'Teddy Riner (watchlist)' },
];

const TOPIC_KEYWORDS = /pr[eé]sidentielle|2027|parrainage|conseil constitutionnel|plf\s*2027|budget|retraite|pouvoir d['’]achat|smic|tva|logement|loyer|imp[oô]t|d[eé]ficit|h[oô]pital|sant[eé]|immigration|oqtf|[eé]nergie|nucl[eé]aire|s[eé]curit[eé]|justice|[eé]cole|europe|d[eé]fense/i;
const BANNED_POLL_RE = /\bsondage(s)?\b|\bintentions? de vote\b/i;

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

function stripHtmlAndEntities(raw) {
  return String(raw || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? stripHtmlAndEntities(m[1]) : '';
}

function detectTheme(text) {
  if (/retraite|travail|ch[oô]mage|smic|heure/i.test(text)) return 'retraites_travail';
  if (/logement|loyer|immobilier|passoire|h[eé]bergement/i.test(text)) return 'logement_territoires';
  if (/pouvoir d['’]achat|tva|imp[oô]t|budget|plf|d[eé]ficit|dette|fiscalit/i.test(text)) return 'pouvoir_achat';
  if (/sant[eé]|h[oô]pital|m[eé]decin|s[eé]curit[eé] sociale/i.test(text)) return 'sante';
  if (/[eé]cologie|climat|[eé]nergie|nucl[eé]aire|epr|carbone/i.test(text)) return 'ecologie_energie';
  if (/s[eé]curit[eé]|justice|police|prison|d[eé]lit/i.test(text)) return 'securite_justice';
  if (/immigration|oqtf|nationalit|fronti[eè]re/i.test(text)) return 'immigration_integration';
  if (/europe|otan|d[eé]fense|ukraine|diplomatie/i.test(text)) return 'europe_international';
  if (/[eé]cole|universit[eé]|jeunesse|[eé]ducation|recherche/i.test(text)) return 'education_jeunesse';
  return 'institutions_democratie';
}

function extractJsonArray(text) {
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  const candidates = [cleaned];
  const first = cleaned.indexOf('[');
  const last = cleaned.lastIndexOf(']');
  if (first !== -1 && last > first) {
    candidates.push(cleaned.slice(first, last + 1));
  }
  for (const c of candidates) {
    try {
      const parsed = JSON.parse(c);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // continue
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

async function fetchViaGemini(dateStr) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  const prompt = [
    `Date du jour : ${dateStr} (Europe/Paris).`,
    `Réalise une veille factuelle stricte des DERNIÈRES 24 HEURES sur la présidentielle française 2027 pour VoteAveugle 2027.`,
    `Périmètre :`,
    `- Les 13 candidats déclarés : Nathalie Arthaud, François Asselineau, Gabriel Attal, Nicolas Dupont-Aignan, Raphaël Glucksmann, Marine Le Pen, David Lisnard, Jean-Luc Mélenchon, Édouard Philippe, Bruno Retailleau, Fabien Roussel, Dominique de Villepin, Éric Zemmour.`,
    `- Watchlist : Natacha Polony, Teddy Riner.`,
    `- Contexte officiel : calendrier électoral Élysée (11 et 25 avril 2027, parrainages jusqu'au 5 mars 2027), décisions Conseil constitutionnel, INSEE, ARCOM, Code électoral.`,
    ``,
    `Règles impératives :`,
    `- UNIQUEMENT des faits nouveaux vérifiés publiés dans les dernières 24h avec URL réelle et vérifiable.`,
    `- Aucune invention, aucune extrapolation, aucun terme interdit par la loi du 19 juillet 1977.`,
    `- Réponds EXCLUSIVEMENT par un tableau JSON pur (sans texte avant ni après).`,
    `- Si aucune nouveauté vérifiée n'est trouvée, réponds exactement : []`,
    `- Sinon, chaque objet du tableau DOIT contenir ces 10 clés exactes :`,
    JSON.stringify(CSV_COLUMNS),
  ].join('\n');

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
      generationConfig: { temperature: 0.2, maxOutputTokens: 8192 },
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`HTTP ${resp.status}: ${errText.slice(0, 240)}`);
  }

  const payload = await resp.json();
  const parts = payload?.candidates?.[0]?.content?.parts || [];
  const textParts = parts
    .filter((p) => p && !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('\n')
    .trim();

  if (!textParts) return [];
  return extractJsonArray(textParts);
}

async function fetchViaRssFeeds(dateStr) {
  const cutoffMs = Date.now() - 36 * 3600 * 1000;
  const collected = [];

  for (const feed of RSS_FEEDS) {
    try {
      const resp = await fetch(feed.url, {
        headers: { 'User-Agent': 'VoteAveugle2027-Veille/1.0 (+https://voteaveugle2027.fr)' },
      });
      if (!resp.ok) {
        console.warn(`[rss] ${feed.name} -> HTTP ${resp.status}`);
        continue;
      }
      const xml = await resp.text();
      const items = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
      let matchedCount = 0;

      for (const item of items) {
        const title = extractTag(item, 'title');
        const link = extractTag(item, 'link');
        const desc = extractTag(item, 'description');
        const pubRaw = extractTag(item, 'pubDate');
        const pubMs = pubRaw ? Date.parse(pubRaw) : NaN;

        if (!title || !/^https?:\/\//i.test(link)) continue;
        if (!Number.isNaN(pubMs) && pubMs < cutoffMs) continue;

        const fullText = `${title} ${desc}`;
        if (BANNED_POLL_RE.test(fullText)) continue;

        const matchedCandidates = CANDIDATES.filter((c) => c.match.test(fullText));
        if (matchedCandidates.length === 0 && !TOPIC_KEYWORDS.test(fullText)) continue;

        const pubIso = !Number.isNaN(pubMs)
          ? new Date(pubMs).toISOString().slice(0, 10)
          : dateStr;
        const theme = detectTheme(fullText);
        const primary = matchedCandidates[0]?.label || feed.name;
        const allMatched = matchedCandidates.map((c) => c.label).join(', ');
        const summary = desc.slice(0, 320);

        collected.push({
          section: matchedCandidates.length > 0 ? 'candidat' : feed.section,
          id_ou_candidat: primary,
          type_ou_theme: theme,
          titre_ou_sujet: `[${feed.name}] ${title}`.slice(0, 220),
          detail_vie_quotidienne: summary,
          detail_programmes_lois: summary,
          options_ou_candidats: allMatched || 'Contexte général 2027',
          impact_quiz: matchedCandidates.length > 0 ? 'a_verifier' : 'contexte',
          source_date: pubIso,
          source_url: link,
        });
        matchedCount += 1;
        if (matchedCount >= 6) break;
      }
      console.log(`[rss] ${feed.name}: ${matchedCount} entrée(s) pertinente(s)`);
    } catch (err) {
      console.warn(`[rss] ${feed.name} ignoré: ${err.message}`);
    }
  }

  return collected.slice(0, 15);
}

function markProcessed() {
  ensureDirs();
  const queue = readJson(QUEUE_PATH, []);
  if (!Array.isArray(queue) || queue.length === 0) {
    console.log('File data/veille_a_traiter.json déjà vide.');
    return;
  }
  const archivePath = path.join(ARCHIVES_DIR, `veille_traitee_${todayIsoParis()}.json`);
  const existing = readJson(archivePath, []);
  writeJson(archivePath, existing.concat(queue));
  writeJson(QUEUE_PATH, []);
  console.log(`${queue.length} entrée(s) archivée(s) dans ${archivePath}.`);
}

async function runFetch() {
  ensureDirs();
  const dateStr = todayIsoParis();
  let rawEntries = null;
  let sourceMode = 'gemini';

  try {
    rawEntries = await fetchViaGemini(dateStr);
  } catch (err) {
    console.warn(`[veille] Gemini indisponible (${err.message}) -> bascule automatique sur les flux RSS gratuits.`);
  }

  if (!Array.isArray(rawEntries)) {
    sourceMode = 'rss_gratuit';
    rawEntries = await fetchViaRssFeeds(dateStr);
  }

  console.log(`[veille] Mode utilisé : ${sourceMode} (${rawEntries.length} entrée(s) brute(s))`);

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
  state.last_source_mode = sourceMode;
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
    console.log(`${added.length} nouvelle(s) entrée(s) ajoutée(s) via ${sourceMode}.`);
  } else {
    setGithubOutput('HAS_CHANGES', 'false');
    setGithubOutput('ADDED_COUNT', '0');
    console.log(`Aucune nouvelle entrée unique détectée (${sourceMode}).`);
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
