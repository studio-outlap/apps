# Étape 6 — Test de compréhension

Cible : `docs/designs/the-five-crowns.md` version 2 (parties 1–422 et 423–674). Le relecteur
n'a lu que le document.

## Ce que propose le document (paraphrase du relecteur)

Une réécriture complète de l'app Android « Les 5 Rois » : même comportement, même apparence
et mêmes données que la TEST n°13 (commit `9a105ff`), mais le code est rangé en trois
couches : `packages/core` (commun à toutes les apps : thème, composants, navigation maison,
enregistrement, traductions, réglages, À propos, bandeau TEST), `src/scoring/` (dans l'app,
isolé comme un module : joueurs, groupes, parties, totaux, stats, célébration) et le reste de
l'app (règles des 5 Rois, saisie par cartes, écran de partie). ESLint contrôle qui importe
quoi. `templates/app/` reçoit une app minimale. Livraison en 5 tranches, une par commit, avec
une app qui démarre et `npm run check` vert après chacune.

## Comment fonctionne le système actuel (paraphrase du relecteur)

L'app actuelle est la traduction écran par écran d'une page HTML (« v71 »). Presque tout est
dans l'app (≈ 3 000 lignes de composants, `Nav.tsx`, `AppState.tsx`, traductions en
8 langues) ; `packages/core` a un thème et des fonctions d'enregistrement que l'app n'utilise
pas. Les données forment un seul objet JSON sous la clé `the-five-crowns.state.v1`, relu
prudemment et réécrit en entier à chaque action. Un module de mise à jour par GitHub sera
retiré à « l'étape 4 », lors du passage à Google Play.

## Constats

| # | Gravité | Constat |
|---|---|---|
| 1 | Majeur | Ordre des tranches incohérent : `kit.tsx` supprimé en tranche 2 alors qu'`Avatar`, `Crown`, `SuitIcon` ne sont recréés qu'en tranches 3–4 ; `scoring/persist.ts` (tranche 1) dépend de `scoring/types.ts` (tranche 3). G6 n'est pas démontré. |
| 2 | Majeur | On ne sait pas quels écrans sont actifs entre les tranches 3 et 4 ; « supprimé au fur et à mesure » contredit le point 26. |
| 3 | Majeur | Passage depuis la 1.0.2 promis (G2, CUJ 1) mais ni expliqué ni testé : seule la fixture TEST n°13 existe, et la TEST est une autre app Android. |
| 4 | Majeur | « Étape 4 » et « étape 5 » jamais définies ; « étape 5 » désigne deux choses (projet et revue egm). |
| 5 | Majeur | « Annuler / Rétablir » apparaît au point 6 sans être décrit ailleurs. |
| 6 | Mineur | Le « seuil d'avertissement (7 joueurs) » n'est pas expliqué. |
| 7 | Mineur | Écran allumé « pendant une partie » : comment core le sait-il ? |
| 8 | Mineur | Termes non définis : v71, egm, CUJ, table `BACK`, `STUDIO_PREVIEW_WEB=1`. |
| 9 | Mineur | « Même APK » (G5) ambigu. |
| 10 | Mineur | Le lien entre fusion sur `develop` et build TEST n'est pas expliqué. |
| 11 | Mineur | G4 parle de 7 fichiers de tests, la section Règles en nomme 4. |
