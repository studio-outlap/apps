# Étape 5 — Zoom Out initial

Cible : [`docs/designs/the-five-crowns.md`](../../the-five-crowns.md) (brouillon du 2026-12-09).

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
