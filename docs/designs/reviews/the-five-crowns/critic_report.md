# Étape 7 — Revue critique (partie fonctionnelle, lignes 1–422)

## Relecteur « structure » (standard feature-spec)

| # | Gravité | Constat | Correction proposée |
|---|---|---|---|
| S1 | Majeur | Pas de section « Risques et limites » : les risques (régression, perte de données, limite de taille AsyncStorage, contournement de la règle d'imports, contrôle photos/couleurs, noms de réglages réservés) sont dispersés. | Ajouter une section « Risques et limites » : risque, impact, parade. |
| S2 | Majeur | Rejets attribués au propriétaire sans lien (alternatives A et D). | Citer la source ou formuler le rejet comme un compromis technique. |
| S3 | Majeur | Le plan est écrit comme si D1/D2 étaient décidés. | Ligne « Décision : … » sous chaque D, ou sections marquées conditionnelles. |
| S4 | Majeur | « Ressources » et « Améliorations futures » en H3 orphelins sous les exigences non fonctionnelles. | Les passer en H2 ou les grouper en « Annexes ». |
| S5 | Mineur | Alternatives C, D, E sans avantages/inconvénients. | Même gabarit pour les cinq. |
| S6 | Mineur | D3, D4 construits autrement que D1, D2. | Même forme. |
| S7 | Mineur | Renvois imprécis (« voir Exigences », « voir « Traductions » »). | Noms exacts de titres. |
| S8 | Mineur | Chemins écrits de deux façons. | Annoncer la convention. |
| S9 | Mineur | Le tableau Écrans ne couvre pas §13–§14 de FONCTIONNALITES.md. | Tableau complet. |
| S10 | Mineur | « CUJ » jamais expliqué. | Le développer une fois. |
| S11 | Mineur | Deux « références » (v71 et TEST n°13). | Une phrase de lien. |
| S12 | Mineur | Séparateurs irréguliers. | Uniformiser. |

## Relecteur « style »

Aucun bloquant. Problèmes principaux : termes à double sens, affirmations plus fortes que leurs preuves,
jargon dans les parties que le propriétaire doit lire.

| # | Gravité | Constat |
|---|---|---|
| T1 | Majeur | « Étape » désigne à la fois une étape de la revue egm et une étape du projet (étape 4 = Google Play) ; aucune n'est définie. |
| T2 | Majeur | « TEST n°13 validée » : dans CLAUDE.md, « valider » veut dire passer en prod. Écrire « testée ». |
| T3 | Majeur | « Même APK » contredit « taille à ±5 % ». |
| T4 | Majeur | Compatibilité avec la 1.0.2 affirmée mais non vérifiée ; « vérifié » au passé pour un test à écrire ; la TEST s'installe à côté de la PROD, pas par-dessus. |
| T5 | Majeur | « PR vers develop » : CLAUDE.md dit que le projet n'utilise pas de PR. Exception à expliquer (demandée par le propriétaire), ainsi que « git revert ». |
| T6 | Majeur | Alternative D : « rejeté par l'auteur et demandé par le propriétaire » dit le contraire de ce qui est voulu. |
| T7 | Majeur | « Rien n'est réutilisable » et « n'arrive jamais » sont exagérés. |
| T8 | Majeur | « Pas de démarrage plus lent » : rien n'est mesurable. |
| T9 | Majeur | Limite d'AsyncStorage citée sans chiffre ni seuil d'action. |
| T10 | Majeur | Jargon dans « Décisions du propriétaire » (import, ESLint, dépendances, transitions natives…) ; dire ce que le propriétaire verra. D3/D4 pas au même format que D1/D2. |
| T11–T27 | Mineur | Statut « étape 5 egm » obscur ; « v71 » non expliquée ; « 3 000 lignes » sans source ; « propre » subjectif ; 7 fichiers de tests non listés ; « quelques heures » non étayé ; CUJ ; « simples » ; numérotation des manches (0–10 / 1–11) ; « réellement » ; « au plus ~250 » ; termes de développeur ; « Raison du rejet : rejeté par » ; « sont simples » ; « 8 joueurs dont 8 » ; mise à jour GitHub répétée 4 fois ; « 36 Mo » sans source. |

## Relecteur « conception » (standard feature-spec)

Vérifié contre le code. 2 bloquants, 9 majeurs, 6 mineurs.

| # | Gravité | Constat | Recommandation |
|---|---|---|---|
| B1 | Bloquant | `scoring/` ne peut pas être construit comme décrit : ses écrans dépendent de la couronne, des couleurs de cartes (`SuitIcon`, `SUIT_TOKENS`, `COLOR_TOKENS`), du panneau Règles, de l'état de navigation (`sel`, `histN`), des écrans de l'app (Revanche → partie), des textes de l'app et du contexte de données. | Lister exactement ce que `scoring/` reçoit (dessins, couleurs, rappels de navigation, textes à lui, propriétaire du contexte de données) et le vérifier fichier par fichier. |
| B2 | Bloquant | Une lecture ratée au démarrage donne un état vide, que la première action réécrit sur les vraies données : perte totale silencieuse. Les photos copiées dans chaque partie mènent tôt ou tard aux limites Android d'AsyncStorage (≈ 6 Mo au total, ≈ 2 Mo par valeur lue). Le test de taille en Jest (stockage simulé) ne peut pas mesurer ces limites. | Donner les vrais chiffres ; ne jamais écrire si la lecture initiale a échoué (message + écritures bloquées) ; sinon risque accepté par le propriétaire. |
| M1 | Majeur | `core/theme.ts` n'est pas inutilisé : `UpdateBanner`, `AboutScreen`, `TestBanner` importent son type `Theme` ; « À propos » contient lui-même `UpdateBanner`. | Garder le type (ou un adaptateur) jusqu'à Google Play ; décrire À propos + bandeau. |
| M2 | Majeur | Le modèle n'est couvert ni par les workspaces, ni par `typecheck` (liste figée), ni par `list-apps.mjs`. | Dire comment il est installé, vérifié et testé ; `typecheck` automatique pour toute nouvelle app. |
| M3 | Majeur | Déplacer polices, écran allumé, langue, zones sûres dans core change les dépendances (peerDependencies, liaison native par l'app, expo-doctor). | Lister les peerDependencies de core et garder les dépendances natives dans chaque app. |
| M4 | Majeur | Pas de section risques. | L'ajouter. |
| M5 | Majeur | Pas de méthode de vérification de la parité (G1). | Liste de parité ligne par ligne avec type de vérification ; captures de référence prises sur la TEST n°13 avant tout changement. |
| M6 | Majeur | « L'app démarre après chaque tranche » n'est jamais vérifié sur un vrai build. | Dire comment le démarrage est vérifié par tranche. |
| M7 | Majeur | La première PROD avec la reconstruction sera aussi la première version Google Play : la famille reçoit les deux changements ensemble ; pas de retour arrière PROD (workflow 3 inexistant, Play refuse un `versionCode` plus petit). | Dire l'ordre prévu et le retour arrière PROD. |
| M8 | Majeur | Écrire réglages et données « ensemble » n'est sûr que s'il n'y a qu'une seule source. | Un seul store dans core, une seule fonction de modification, une seule file d'écriture. |
| M9 | Majeur | Fixture de compatibilité insuffisante (1.0.2 et n°13). | Fixtures des deux versions ; aller-retour champ par champ, y compris les défauts (`vib !== false`…). |
| N1–N6 | Mineur | Rejets attribués au propriétaire sans lien ; PR contraire à CLAUDE.md ; `no-restricted-imports` ne sait pas faire une liste blanche (utiliser `import/no-restricted-paths` + un test qui la déclenche) ; compatibilité de `@testing-library/react-native` à vérifier ; nommer `MAXP` et ses 2 usages ; règle de découpage implicite pour `panels.tsx`/`kit.tsx`. | — |

Vérifié exact : clé et champs des données, formes des types, contrôles photo/couleur, Nav 87 lignes,
`histN` 60, zoom ×1,4, défauts des réglages, tailles des fichiers, 7 fichiers de tests,
`app.config.ts`, `core/storage.ts` inutilisé par l'app.

## Vérification par l'auteur

* Format des données 1.0.2 = TEST n°13 : `git diff e16dba1 9a105ff` ne montre aucune différence dans
  `src/logic/` et `src/state/`. Une seule fixture couvre donc les deux versions (M9, compréhension n°3).
* B2 confirmé dans le code : `loadState()` (`src/state/AppState.tsx`) renvoie `emptyState()` en cas
  d'erreur de lecture ou de JSON abîmé ; la modification suivante écrit cet état vide.
