# Configuration de la Page LinkedIn — VoteAveugle 2027

> **Rappel critique de discrétion professionnelle** : ne publiez, ne likez et ne commentez **jamais** depuis votre profil LinkedIn personnel (même si votre projet est indépendant). Créez uniquement une **Page LinkedIn dédiée** « VoteAveugle 2027 » : les administrateurs restent totalement invisibles du public.
>
> **Facturation B2B avant création de micro-entreprise** : en cas d'accord en marque blanche (presse régionale PQR, webmédia, école ou université) avant création de statut juridique, facturez via une couveuse d'entreprise, une CAE ou du portage salarial.

## Fiche de paramétrage exacte

| Champ LinkedIn (Page Entreprise / Projet) | Valeur exacte à configurer | Remarque |
| :--- | :--- | :--- |
| Nom de la Page | `VoteAveugle 2027` | Cohérent avec tout l'écosystème |
| URL publique LinkedIn | `linkedin.com/company/voteaveugle2027` | Slug propre et lisible |
| Site web | `https://voteaveugle2027.fr/?src=linkedin` | Suivi sans cookie dans Supabase (`source_channel`) & Cloudflare |
| Secteur | `Services civiques et sociaux` | Angle civic-tech / média (alternative : Services et conseil en informatique) |
| Taille / Type | `0-1 employé` • `Initiative indépendante` (ou Privée) | Transparent et sobre |
| Logo (300×300 px min) | `../../assets/avatar.png` | Format carré 1:1 (512×512 px) déjà prêt |
| Image de couverture | `visuels/cover_linkedin.png` | 2256×382 px (ratio exact 1128×191 px en 2x Retina, 320 px gauche 1x libres) |
| Slogan (≤ 120 car.) | `Comparateur présidentiel 2027 à l'aveugle sur cas concrets • 100 % côté navigateur, open source, 0 pub, 0 cookie.` | 112 caractères — Angle Tech, RGPD & indépendance |
| Bouton personnalisé | `Consulter le site web` → `https://voteaveugle2027.fr/?src=linkedin` | Lien tracké sans cookie |
| E-mail / Contact (dans À propos) | `contact@voteaveugle2027.fr` | Pour journalistes, podcasts et demandes marque blanche |

## Section « À propos »

```text
VoteAveugle 2027 est un comparateur citoyen indépendant et open source conçu pour l'élection présidentielle française de 2027.

Son principe : permettre aux électeurs de comparer les 13 programmes déclarés (classés par ordre alphabétique strict et actualisés jusqu'à la clôture des 500 parrainages du 12 mars 2027) à partir de 15 ou 30 cas concrets du quotidien, sans jamais afficher de nom ni d'étiquette partisane avant le résultat final.

Deux modes sont proposés — « Vie quotidienne » (sans jargon) et « Programmes & Lois » (mesures sourcées) — avec un « Comparatif Miroir » mesurant l'effet du vocabulaire politique sur les choix individuels.

Architecture « Privacy-by-Design » :
- 100 % du calcul est exécuté côté navigateur (aucune collecte d'opinion politique personnelle au sens de l'article 9 du RGPD).
- Zéro compte utilisateur, zéro cookie publicitaire, zéro publicité politique sponsorisée (conformité au règlement UE 2024/900).
- Algorithme transparent et vérifiable.

Médias, PQR, podcasts, écoles et universités : VoteAveugle 2027 est intégrable en marque blanche (iframe personnalisable). Contact : contact@voteaveugle2027.fr.

Avertissement légal (loi du 19 juillet 1977) : consultation citoyenne participative sur base volontaire — résultats non représentatifs de l'électorat français (ne constitue pas une enquête d’opinion représentative).
```

## Vérifications post-création

1. Tester `https://voteaveugle2027.fr/?src=linkedin` dans le **LinkedIn Post Inspector** (`https://www.linkedin.com/post-inspector/`) pour vérifier que l'aperçu affiche bien `assets/og-image.png`.
2. Vérifier qu'une visite test remonte bien `linkedin` dans la colonne `source_channel` (Supabase).
3. Vérifier avant chaque publication que le sélecteur d'auteur affiche bien la **Page VoteAveugle 2027** et jamais le profil personnel.
