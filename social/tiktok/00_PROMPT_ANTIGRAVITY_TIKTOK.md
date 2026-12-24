# Mission Antigravity : Création, vérification et lancement du compte TikTok @voteaveugle2027

Tu agis sur le projet **VoteAveugle 2027** (dossier local `site-voteaveugle/`).
Tous les supports texte, visuels HD (PNG 1080x1920), la photo de profil (`avatar_tiktok.png`), les 3 vidéos verticales (MP4 9:16) et le planning CSV sont **déjà présents** dans `social/tiktok/`.

Ton objectif : auditer le pack local, vérifier le bon fonctionnement du lien de tracking sans cookie `?src=tiktok` sur le site en production, puis m'assister pas à pas dans la création et la configuration du compte TikTok `@voteaveugle2027` via ton navigateur intégré, en respectant strictement la sécurité anti-shadowban et le cadre légal français.

---

## 1. Inventaire des fichiers déjà fournis dans `social/tiktok/`
- `social/tiktok/01_profil_tiktok.md` — Fiche complète du compte (identifiant, bio Phase 1 & Phase 2, lien UTM, réglages).
- `social/tiktok/02_carrousel_epingle_textes.md` — Textes, légende complète, hashtags et 1er commentaire épinglé du Carrousel Photo.
- `social/tiktok/03_scripts_videos_et_legendes.md` — Scripts voix off, légendes et commentaires épinglés pour les 3 vidéos.
- `social/tiktok/04_moderation_neutre.md` — Banque de 6 réponses neutres pour les commentaires.
- `social/tiktok/05_planning_metricool_tiktok.csv` — Planning prêt à importer dans Metricool / TikTok Studio.
- `social/tiktok/assets/avatar_tiktok.png` — Photo de profil carrée 1024x1024 px.
- `social/tiktok/slides/slide_01_accroche.png` à `slide_06_cta_mentions_legales.png` — Les 6 visuels HD 1080x1920 px du carrousel épinglé.
- `social/tiktok/videos/video_01_comparatif_miroir.mp4` — Vidéo verticale 9:16 (à épingler en n°2).
- `social/tiktok/videos/video_02_cas_pouvoir_achat.mp4` — Vidéo verticale 9:16 (à épingler en n°3).
- `social/tiktok/videos/video_03_cas_logement.mp4` — Vidéo verticale 9:16.

---

## 2. Garde-fous absolus (à respecter impérativement)
1. **Loi du 19 juillet 1977** : INTERDICTION absolue d'utiliser le terme interdit par la loi du 19 juillet 1977 pour désigner VoteAveugle 2027 ou son Élection Parallèle. Utiliser exclusivement « consultation citoyenne participative », « comparateur à l'aveugle » ou « expérience à l'aveugle », et conserver la mention : « Résultats non représentatifs de l'électorat français (ne constitue pas une enquête d’opinion représentative — Loi du 19 juillet 1977) ».
2. **RGPD art. 9 & Règlement (UE) 2024/900** : Calcul 100 % navigateur, 0 compte utilisateur, 0 cookie publicitaire, 0 publicité politique sponsorisée.
3. **Neutralité & chiffres à jour** : 13 candidats déclarés classés par ordre alphabétique strict (actualisation officielle après la clôture des 500 parrainages le 12 mars 2027). Toujours mentionner « 15 ou 30 cas concrets » (jamais « 18 cas concrets »).
4. **Réserve électorale** : Gel obligatoire de toute publication de tendances agrégées les **17–18 avril 2027** (1er tour) et **1er–2 mai 2027** (2nd tour).
5. **Sécurité anti-shadowban TikTok** : NE JAMAIS créer le compte, remplir de mot de passe, contourner un CAPTCHA ou cliquer sur « Publier » en autonomie totale. Ouvre les pages dans ton navigateur intégré, guide-moi étape par étape et **mets-toi en pause** pour chaque validation humaine (CAPTCHA, code de vérification Zimbra sur `contact@voteaveugle2027.fr`, mot de passe, clic final).

---

## 3. Étape 1 — Audit local et vérification technique (en autonomie)
1. Vérifie que tous les fichiers listés en Section 1 sont présents et non vides dans `social/tiktok/`.
2. Copie si besoin `social/tiktok/assets/avatar_tiktok.png` en backup propre sans écraser `assets/avatar.png` s'il existe déjà.
3. Ouvre `https://voteaveugle2027.fr/?src=tiktok` dans ton navigateur intégré en vue mobile (`390x844`) et vérifie :
   - Que la page charge sans erreur console ;
   - Que le paramètre `src=tiktok` est bien capté comme `source_channel` (vérifie le code dans `index.html`) ;
   - Que l'expérience mobile est fluide (bouton de démarrage visible au-dessus de la ligne de flottaison).

---

## 4. Étape 2 — Création et configuration du compte TikTok (mode supervisé)
1. Ouvre `https://www.tiktok.com/signup` dans ton navigateur intégré.
2. **Mets-toi en pause** et laisse-moi créer le compte avec `contact@voteaveugle2027.fr` (je gère la date de naissance, le mot de passe, le CAPTCHA et le code reçu sur Zimbra).
3. Rappelle-moi de laisser le compte en **Compte Personnel** (ne PAS basculer en Compte Entreprise : pas de SIRET requis et accès complet aux sons tendance TikTok).
4. Une fois connecté, guide-moi sur la page *Modifier le profil* pour appliquer les valeurs exactes de `social/tiktok/01_profil_tiktok.md` :
   - **Nom d'utilisateur** : `voteaveugle2027`
   - **Nom affiché** : `VoteAveugle 2027`
   - **Photo de profil** : `social/tiktok/assets/avatar_tiktok.png`
   - **Bio Phase 1 (< 1 000 abonnés, 77/80 car.)** :
     ```
     Vote à l'aveugle pour 2027
     Cas concrets • 0 pub • 0 cookie
     voteaveugle2027.fr
     ```
5. Vérifie dans les paramètres de confidentialité que :
   - Le compte est **Public** ;
   - Les commentaires sont activés avec le filtre anti-spam / mots-clés injurieux activé ;
   - Un téléphone ou un e-mail de secours permanent est configuré en plus de `contact@voteaveugle2027.fr`.

---

## 5. Étape 3 — Préparation du 1er post (Carrousel Photo épinglé) et de la programmation
1. Note importante TikTok : la publication en **Mode Photo / Carrousel** (les 6 slides de `social/tiktok/slides/`) se fait idéalement depuis l'application mobile TikTok (ou TikTok Studio) pour garantir le mode Swipe et ajouter une musique calme/tendance.
2. Ouvre `https://www.tiktok.com/tiktokstudio` dans ton navigateur intégré afin de vérifier l'accès à **TikTok Studio** pour téléverser les 3 vidéos MP4 (`social/tiktok/videos/`).
3. Affiche-moi dans un récapitulatif final clair :
   - Le résultat du test mobile `https://voteaveugle2027.fr/?src=tiktok` ;
   - La légende exacte et le 1er commentaire à épingler prêts à copier-coller pour le Carrousel Photo ;
   - La check-list des 4 actions manuelles à faire sur téléphone (publier les 6 slides en Mode Photo, épingler le Carrousel + son 1er commentaire, connecter `@voteaveugle2027` dans **Metricool**, programmer les 3 vidéos MP4 avec un son tendance).
