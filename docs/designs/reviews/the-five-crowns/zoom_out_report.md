# Étape 5 — Zoom Out initial

Cible : [`docs/designs/the-five-crowns.md`](../../the-five-crowns.md) (brouillon du 2026-12-09).

## Partie 1 — Zoom Out (architecte sceptique)

Contexte suffisant : **OUI**. Le besoin et ses raisons sont confirmés par le code (`Game.tsx` 842 lignes,
`kit.tsx` 743, `panels.tsx` 611, `core/theme.ts` inutilisé, `templates/app/` vide).
Verdict : le socle `packages/core` est justifié par CLAUDE.md §3. Le point faible est la couche
`<COMPTEURS>` configurable, construite pour une deuxième app qui n'existe pas.

| # | Gravité | Section | Constat | Chemin plus simple |
|---|---|---|---|---|
| 1 | Majeur | D1, points 16–25 | Même en option A, le plan ajoute des points d'extension pour une app imaginaire (`GameRules.dealer` à une seule valeur, `lowWins` toujours vrai, contextes `ScoringProvider`/`decor`, emplacements `RoundBanner`/`ScoreEntry`). Contraire à CLAUDE.md §3. | D1 option A **sans paramètres** : dossier séparé, imports directs des constantes des 5 Rois. Les besoins réels du 2e compteur diront quoi paramétrer. |
| 2 | Majeur | Points 12, 13 | Retravailler `UpdateBanner` (thème, traductions `update.*`, branchement dans `AppShell`) contredit CLAUDE.md §5. | Laisser `update.ts` et `UpdateBanner.tsx` tels quels, montés par l'app. |
| 3 | Majeur | Points 6, 7 | `createStore` ignore `core/storage.ts` (`loadJSON`/`saveJSON`) ; les réglages font un aller-retour app → core → app. | Construire `createStore` sur `storage.ts` (ou le remplacer explicitement) ; le store de core possède tout l'objet. |
| 4 | Majeur | Données, point 30 | Renommer les jetons de couleur en interne ajoute une conversion à chaque lecture/écriture, donc un nouveau risque de perte de données, pour des noms plus jolis. | Garder `'--s-heart'` etc. comme valeurs internes, avec un commentaire. |
| 5 | Majeur | Ordre de travail | Tout est reconstruit avant que l'app remarche ; une régression ne peut pas être isolée. | Garder la reconstruction mais la livrer par tranches qui laissent chacune une app fonctionnelle. |
| 6 | Majeur | Problème, CUJ 4, G3 | Aucun point du plan ne remplit `templates/app/`, pourtant cité comme raison du travail. | Ajouter ce point (preuve de G3/CUJ 4) ou retirer la promesse. |
| 7 | Majeur | Questions ouvertes | D1 et D2 sans recommandation pour un propriétaire débutant ; le plan existe en plusieurs versions. D2 B/C changent le retour, en conflit avec G1. | Recommander D2 A (déplacer `state/Nav.tsx` dans core) et D1 A. |
| 8 | Mineur | Points 7, 8 | `celeb` (animation de victoire) est propre aux compteurs, pas à toutes les apps. | Ligne de réglage ajoutée par l'app. |
| 9 | Mineur | Socle visuel, règles, points 17/28/29 | Trop de détails bas niveau (couleurs, tailles, listes de fonctions) qui vieilliront. | Renvoyer aux fichiers sources et à la liste de parité ; garder les interfaces entre couches. |
| 10 | Mineur | Règle de dépendance | Test maison pour les imports. | Règle ESLint `no-restricted-imports`, déjà lancée par `check`. |
| 11 | Mineur | G4, D4 | Un test de rendu par composant coûte plus qu'il ne rapporte. | Garder D4 pour le test de parcours seulement. |
| 12 | Mineur | G3 | Objectif en lignes de code. | Juger sur le contenu du dossier de l'app et sur le modèle rempli. |

À garder : format et clé des données, lecture prudente, test de compatibilité avec fixture,
textes déplacés et comparés, rejet des alternatives B et D, identité Android et workflow inchangés.

## Partie 2 — Inventive Catalyst (mode REVIEW)

Rapport du relecteur indépendant (traduit et résumé fidèlement).

| # | Gravité | Section | Faux compromis | Résolution proposée |
|---|---|---|---|---|
| 1 | Majeur | D1 | Les options A/B/C paraissent opposées, alors que le plan paie de toute façon le coût de B (points d'extension `decor`, `GameRules`). Le seul vrai risque de A est le déplacement ultérieur, parce que rien ne protège la frontière du dossier. | **Option A'** : `src/scoring/` dans l'app, organisé comme un paquet (un seul `index.ts`, aucun import vers le reste de l'app), frontière vérifiée par `layers.test.ts`. Le jour du 2e compteur : `git mv` + `package.json`. La règle de CLAUDE.md reste intacte. |
| 2 | Majeur | Données, Enregistrement | La photo est copiée dans chaque partie (`logic/actions.ts:11`), et tout l'objet est réécrit à chaque action, dans une seule ligne SQLite (AsyncStorage). « Aucune limite au nombre de parties » finira par heurter la limite de taille. Aucune exigence n'est fixée sur la taille des données. | Sans changer le format : jeu de données « grande famille » (500 parties, 8 joueurs avec photo) dans les tests, avec un budget de taille et de temps ; avertissement anticipé dans `createStore`. Dé-duplication des photos notée en amélioration future. |
| 3 | Majeur | Alternative A, ordre de travail | « Reconstruction propre » et « petites étapes sûres » sont présentées comme opposées : tout arrive dans une seule grosse PR, et les régressions ne sont découvertes qu'à la fin. | Remplacement progressif : l'app actuelle utilise les nouvelles couches étape par étape (thème/i18n/store → composants → logique commune → écrans), avec `check` vert et un build TEST à chaque étape. Même résultat final. |
| 4 | Majeur | Points 12, 13, 37 | Traduire, re-thémer et brancher `UpdateBanner` dans le nouveau socle contredit CLAUDE.md §5 (« ne pas l'étendre »). | `AppShell` reçoit un emplacement facultatif ; l'app y passe l'`UpdateBanner` actuel tel quel. Pas de clés `update.*`. |
| 5 | Mineur | D2 | Avec B ou C, « transitions natives » et « retour vers le parent fixe » ne sont pas incompatibles. | Garder l'API `createNav(parents)` ; en option C, `go()` remet la pile à [ancêtres…, écran]. |
| 6 | Mineur | D3 | Polices communes contre polices par app. | Polices communes par défaut, remplaçables par un champ facultatif. |
| 7 | Mineur | Point 7, point 34 | Chaque app doit brancher elle-même les réglages communs dans son enregistrement (contraire à G3). | `createStore` gère lui-même les 6 champs de réglages ; l'app ne fournit que la lecture de ses données. Même JSON. |

Points vérifiés sans faux compromis : règles et cache des scores possibles, déplacement des
textes avec comparaison clé par clé, format conservé (retour arrière sûr), conversion des
jetons de couleur dans un seul fichier, rejet des alternatives B, C et D.
