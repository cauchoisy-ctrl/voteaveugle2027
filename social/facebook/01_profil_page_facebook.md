# Configuration de la Page Facebook — VoteAveugle 2027

> **Règle de discrétion commune** : créez toujours une **Page Facebook dédiée** « VoteAveugle 2027 » (rattachée à votre compte personnel uniquement en coulisses — les administrateurs restent totalement invisibles du public). Ne publiez jamais depuis votre profil personnel.

## Fiche de paramétrage exacte

| Champ Facebook | Valeur exacte à configurer | Remarque |
| :--- | :--- | :--- |
| Type | Page Facebook (pas un profil, pas un groupe) | Rattachée au compte personnel (admin invisible) |
| Nom de la Page | `VoteAveugle 2027` | Identique au site, à X, TikTok, Instagram et Tipeee |
| Nom d'utilisateur (@) | `@voteaveugle2027` | Cohérence multi-réseaux |
| Catégorie | `Site web d'actualités et de médias` | Sobre et non partisan (alternative : Site web société et culture) |
| Photo de profil | `../../assets/avatar.png` | Format carré 1:1 (512×512 px) déjà prêt |
| Photo de couverture | `visuels/cover_facebook.png` | Format 1640×624 px (zone sûre centrée mobile/desktop 1280×480 px) |
| Bio / Intro (≤ 101 car.) | `Comparez les programmes 2027 à l'aveugle sur cas concrets. 0 parti • 0 pub • 0 cookie.` | 86 caractères — conforme à la loi du 19 juillet 1977 |
| Site web | `https://voteaveugle2027.fr/?src=fb` | Suivi sans cookie dans `source_channel` (Supabase) |
| E-mail public | `contact@voteaveugle2027.fr` | Boîte Zimbra OVHcloud |
| Bouton d'action (CTA) | `En savoir plus` → `https://voteaveugle2027.fr/?src=fb` | Redirection directe vers le questionnaire |
| Liaison Instagram | Associer `@voteaveugle2027` (Instagram Pro) dans Meta Business Suite | Partage croisé automatique des Reels et carrousels |
| Modération | Activer le filtre d'injures (niveau **Fort**) | Zéro bot de réponse automatique |
| Publicité politique | **Aucune** (ne jamais « booster » de publication) | Conformité Règlement (UE) 2024/900 |

## Texte « À propos » (Informations supplémentaires)

```text
VoteAveugle 2027 est une initiative citoyenne indépendante, gratuite et sans publicité permettant de comparer les programmes des 13 candidats déclarés à l'élection présidentielle 2027 sans voir aucun nom ni étiquette politique avant le résultat final.

Choisissez entre 15 cas concrets (3 minutes) ou 30 cas (parcours complet), en mode « Vie quotidienne » (sans jargon) ou « Programmes & Lois » (mesures officielles sourcées). Le calcul s'effectue à 100 % dans votre navigateur : aucun compte, aucun e-mail et aucun cookie publicitaire.

Actualisation continue des propositions sur sources officielles jusqu'à la clôture des 500 parrainages le 12 mars 2027.

Contact : contact@voteaveugle2027.fr
Soutien indépendant sans publicité : https://fr.tipeee.com/voteaveugle-2027/

Mention légale : consultation citoyenne participative sur base volontaire — résultats non représentatifs de l'électorat français (ne constitue pas une enquête d’opinion représentative au sens de la loi du 19 juillet 1977).
```

## Vérifications post-création

1. Vérifier dans **Meta Business Suite** (`https://business.facebook.com`) que le compte Instagram Professionnel `@voteaveugle2027` est bien relié pour activer la programmation simultanée (Reels + carrousels).
2. Tester `https://voteaveugle2027.fr/?src=fb` dans le **Facebook Sharing Debugger** (`https://developers.facebook.com/tools/debug/`) pour confirmer l'affichage de `assets/og-image.png`.
3. Vérifier qu'une visite test sur `https://voteaveugle2027.fr/?src=fb` remonte bien `fb` dans la colonne `source_channel` (Supabase).
