# Plan de visibilité & de partage — VoteAveugle 2027 (Prêt à valider)

> **Complète** (sans doublon) les fichiers déjà présents :
> - `03_suivi_contacts.csv` (15 chaînes Twitch/YouTube & médias déjà listés)
> - `06_comptes_a_suivre_fb_linkedin.md` (Pages Civic-Tech, PQR et institutions)
>
> **Conformité impérative** : loi du 19 juillet 1977 (jamais le mot interdit ; utiliser *consultation citoyenne participative*, *expérience à l’aveugle*, *comparateur de programmes*), règlement (UE) 2024/900 (0 publicité payante), neutralité et ordre alphabétique strict. **Tout est en brouillon : aucune publication ni envoi sans validation humaine.**

---

## 1. Communautés Reddit francophones (hors `r/france`)

| Communauté | Audience / Thème | Angle recommandé (sans ton promo) | Règle anti-ban | Lien de suivi |
|---|---|---|---|---|
| **`r/developpeurs`** | Développeurs francophones, open source | **Angle technique** : « J’ai codé un comparateur présidentiel 2027 en 1 seul fichier HTML, 0 cookie, calcul 100 % navigateur (RGPD art. 9), suivi anonyme Supabase — retours code/UX bienvenus » | Présenter l’architecture + le dépôt GitHub, demander un avis technique plutôt que pousser au clic | `https://voteaveugle2027.fr/?src=reddit-dev` |
| **`r/EconomiePolitique`** | Débats chiffrés (retraites, fiscalité, dette) | **Angle faits & sources** : présenter la confrontation des 4–5 pistes retraites/TVA avec leur contrepartie budgétaire, sans nom de candidat | Ne pas spammer ; poster 1 seule fois en sollicitant les critiques de sourçage | `https://voteaveugle2027.fr/?src=reddit-ecopol` |
| **`r/economie`** | Macroéconomie, fiscalité, pouvoir d’achat | **Angle débat ouvert** : participer d’abord en commentaire neutre sur un sujet pouvoir d’achat / déficit avant tout partage | Pas de lien dans les premiers commentaires ; respect strict des règles du sub | `https://voteaveugle2027.fr/?src=reddit-eco` |
| **`r/vosfinances`** | Finances perso, fiscalité | **Uniquement en commentaire ponctuel** si une discussion porte sur les réformes fiscales 2027 (ne pas créer de post promo) | Règle stricte de neutralité du sub | *(profil bio)* |

---

## 2. Plateformes Civic-Tech, Open Data & Open Source (liens SEO durables + relais qualifiés)

| Plateforme | URL | Action concrète | Intérêt |
|---|---|---|---|
| **data.gouv.fr** (Réutilisations) | `https://www.data.gouv.fr/` | Publier VoteAveugle 2027 comme **réutilisation citoyenne** liée aux jeux de données des élections / parrainages 2027 | Fort backlink SEO officiel + crédibilité neutre |
| **Démocratie Ouverte** (*DémocraNews*) | `https://democratieouverte.org/` | Envoyer une présentation sobre (3 lignes) pour figurer dans leur veille d’initiatives démocratiques | Audience exactement ciblée civic-tech |
| **Décider Ensemble** (Référentiel Civic Tech) | `https://www.deciderensemble.com/` | Demander le référencement dans la cartographie des outils de participation citoyenne | Visibilité durable auprès des collectivités, profs, médias |
| **La Presse Libre** | `https://lapresselibre.info/` | Signaler l’initiative indépendante (0 pub, 0 cookie, financement Tipeee) | Relais éventuel auprès de rédactions indépendantes |
| **GitHub** (`cauchoisy-ctrl/voteaveugle2027`) | `https://github.com/cauchoisy-ctrl/voteaveugle2027` | Ajouter des topics clairs (`presidentielle-2027`, `civic-tech`, `france`, `open-data`, `privacy-first`) + lien `https://voteaveugle2027.fr/?src=github` dans le README | Trafic développeurs / journalistes data + backlink |

---

## 3. Newsletters & médias pédagogiques (nouveaux contacts hors `03_suivi_contacts.csv`)

- **Démocratie Ouverte / DémocraNews** — angle *innovation démocratique & neutralité algorithmique* (`?src=presse-do`).
- **Fonds pour la Démocratie** — angle *lutte contre la polarisation & comparaison programmatique à l’aveugle* (`?src=presse-fd`).
- **Vie publique** — ne pas démarcher pour de la promo, mais s’en servir comme **source officielle** à citer dans vos posts LinkedIn / X pour asseoir votre crédibilité (et éventuellement les mentionner dans la bibliographie de `/methodologie/`).
- **Associations étudiantes / campus / lycées (EMC)** — proposer le mode « Vie quotidienne » (7 questions en 2 min, sans compte, 0 collecte de données) comme support neutre de débat citoyen.

---

## 4. Commentaires utiles SANS lien (X, LinkedIn, Facebook)

> **Règle d’or** : sous les publications *d’autres comptes*, **jamais de lien promo** (évite le shadowban et l’effet spam). Le lien `?src=` va uniquement **en 1er commentaire de VOS propres posts** ou **quand quelqu’un demande où trouver le lien**.

### Modèle A — Sujet Retraites (neutre, factuel)
```text
Sur les retraites en 2027, on observe en réalité 4 grands arbitrages très différents : retour à 60 ans (hausse des cotisations), retour à 62 ans (redéploiements/fraude), maintien à 63–65 ans (équilibre sans hausse du coût du travail) ou part de capitalisation. Quand on retire les étiquettes des partis, la discussion devient beaucoup plus concrète sur le financement.
```

### Modèle B — Sujet Logement (neutre, factuel)
```text
La crise du logement se joue sur deux fronts souvent opposés : protéger les locataires à court terme (encadrement des loyers, parc social) ou relancer massivement l’offre privée (simplification des normes, calendrier de rénovation). Le vrai point de bascule est souvent ce qu’on accepte de financer ou de déréguler en face.
```

### Modèle C — Sujet Pouvoir d’achat & impôts (neutre, factuel)
```text
Pour augmenter le net en fin de mois, chaque piste a une contrepartie différente : hausse du SMIC (coût employeur / fiscalité hauts revenus), baisse de la TVA de première nécessité (recettes fiscales en moins) ou baisse des cotisations salariales (financement de la Sécu). Comparer les mesures côte à côte sans nom de parti aide à y voir plus clair.
```

---

## 5. Modèle de post `r/developpeurs` (prêt à valider)

**Titre** : `J’ai créé un comparateur présidentiel 2027 à l’aveugle en HTML/JS pur (0 cookie, calcul 100 % navigateur) — retours bienvenus`

```text
Bonjour à tous,

J’ai développé un petit projet citoyen indépendant pour la présidentielle 2027 : VoteAveugle 2027.

Le principe technique :
- Frontend statique en HTML/CSS/JS pur (hébergé sur Netlify), sans framework lourd ni tracker publicitaire.
- 7 questions aléatoires tirées parmi 45 cas concrets (10 thèmes), bascule entre une formulation « Vie quotidienne » (sans jargon) et « Programmes & Lois ».
- Calcul de proximité 100 % côté client (RGPD art. 9 : aucune réponse politique n’est envoyée tant que l’utilisateur ne clique pas volontairement sur « Déposer mon bulletin anonyme »).
- Côté backend : juste Supabase avec RLS strict pour les compteurs globaux anonymes et l’Élection Parallèle volontaire.

Code open source : https://github.com/cauchoisy-ctrl/voteaveugle2027
Démo : https://voteaveugle2027.fr/?src=reddit-dev

Si vous avez des retours sur l’UX mobile, l’accessibilité ou la méthodologie (et si vous repérez une erreur factuelle sourcée), je suis preneur !
```

---

## 6. Ordre d’exécution recommandé (une fois validé par vous)

1. **Vague 1 (cette semaine — gratuit, zéro risque)** :
   - Poster sur **`r/developpeurs`** (avec le modèle ci-dessus, en répondant poliment à chaque commentaire).
   - Ajouter les topics GitHub + lien `?src=github` dans le README du dépôt.
   - Soumettre la fiche **réutilisation** sur **data.gouv.fr**.
2. **Vague 2 (semaine prochaine)** :
   - Envoyer les messages sobres à **Démocratie Ouverte** et **Décider Ensemble**.
   - Envoyer les 5 brouillons déjà prêts dans `03_suivi_contacts.csv` (*Les Surligneurs*, *Jean Massiet*, *Clément Viktorovitch*, *Le Crayon*, *Hygiène Mentale*).
   - Publier 2 à 3 commentaires neutres/semaine (modèles A/B/C, **sans lien**) sur X / LinkedIn / Facebook.
3. **Vague 3 (13 mars 2027 — après les 500 parrainages officiels)** :
   - Relance **PQR** (`site-voteaveugle/social/presse/01_liste_cibles_presse_pqr.csv`) avec le communiqué PDF déjà prêt.
