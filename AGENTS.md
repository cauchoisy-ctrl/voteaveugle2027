# AGENTS.md — VoteAveugle 2027

## Architecture & Flux 100 % GitHub Actions

Ce dépôt (`site-voteaveugle/`) héberge le site statique `https://voteaveugle2027.fr/` (application principale `index.html`, déploiement Netlify).

### Veille nocturne automatisée (2h00 heure de Paris)
- **Script autonome :** `scripts/veille_nuit.mjs` (Node.js 20 natif, zéro dépendance npm).
- **Workflow GitHub Actions :** `.github/workflows/veille-nuit.yml`
  - Hiver (UTC+1) : `cron: '0 1 * * *'` (02h00 Europe/Paris).
  - Été (UTC+2) : ajuster à `cron: '0 0 * * *'`.
- **Fichiers de données :**
  - `data/veille_candidats.csv` : historique cumulatif RFC 4180 UTF-8 (10 colonnes).
  - `data/veille_fetched_state.json` : empreintes SHA-256 pour dédoublonnage strict.
  - `data/veille_a_traiter.json` : file d'attente à intégrer dans `index.html`.
  - `data/archives/veille_AAAA-MM-JJ.json` : archives créées via `node scripts/veille_nuit.mjs --mark-processed`.
- **Keepalive Supabase :** `.github/workflows/supabase-keepalive.yml` (tous les 5 jours).

### Règles impératives de conformité
1. **Loi du 19 juillet 1977 :** interdiction totale du terme désignant une enquête statistique d'opinion. Utiliser exclusivement « consultation citoyenne participative », « expérience à l'aveugle » ou « comparateur de programmes ».
2. **Règlement (UE) 2024/900 & art. L. 52-1 Code électoral :** 100 % organique, zéro publicité politique rémunérée, zéro cookie publicitaire, calcul 100 % navigateur (RGPD art. 9).
3. **Neutralité & ordre alphabétique strict :** les 13 candidats déclarés restent classés d'Arthaud à Zemmour.
4. **Ne jamais pousser directement sur `main` :** toujours passer par une Pull Request vérifiée.

### Calendrier électoral officiel (communiqué Élysée du 23 déc. 2026)
- **Décret de convocation :** au plus tard le 31 janvier 2027.
- **Parrainages électroniques :** ouverts dès le 1er janvier 2027 (décret n° 2026-1137).
- **Clôture des 500 parrainages & inscription listes électorales :** vendredi **5 mars 2027**.
- **Procurations :** jusqu'au vendredi minuit avant chaque tour à compter du 1er avril 2027.
- **1er tour :** dimanche **11 avril 2027** (Outre-mer : samedi **10 avril 2027**).
- **2nd tour :** dimanche **25 avril 2027** (Outre-mer : samedi **24 avril 2027**).
- **Réserve électorale (`APP_CONFIG.ELECTION_FREEZE_MODE = true`) :**
  - samedi 10 avril 0h00 → dimanche 11 avril 20h00 (heure de Paris)
  - samedi 24 avril 0h00 → dimanche 25 avril 20h00 (heure de Paris)
