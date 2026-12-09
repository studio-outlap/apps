# Étape 9 — Prêt à coder ? (plan d'implémentation, version 3)

## Relecteur « style »

| # | Gravité | Constat |
|---|---|---|
| Y1 | Majeur | « Les 7 tests portés » : le plan n'en porte que 6 ; `app-config.test.ts` n'est jamais cité. |
| Y2 | Majeur | Revue de PR : `code-review` est « non utilisé » selon CLAUDE.md §7, et `security-guidance` n'est pas une étape de relecture (CLAUDE.md demande `/security-review`) ; « ce qui est important » n'est pas défini. |
| Y3 | Majeur | `strings.json`, `Home.tsx`, `form.tsx`… cités sans dossier : ambigu. |
| Y4 | Majeur | Libellés « Créer » / « Réécrire » incohérents pour un même type de changement. |
| Y5 | Majeur | « Artefact de la PR » : n'existe pas ; dire où vivent les captures de référence et combien de temps. |
| Y6 | Majeur | « Après la fusion » : dans quelle branche ? Qui écrit la liste des changements par rapport à la 1.0.2, et où ? |
| Y7 | Majeur | Point 0.1 : trois livrables dans une phrase. |
| Y8–Y16 | Mineur | « Proprement » invérifiable ; phrase inutile ; « petite fonction » ; répétitions (check par tranche, `doctor` déjà dans `check`, règle de suppression) ; titres sans contenu (2.5, 2.6, 3.5, 4.5) ; test d'imports sans exemple ; suffixe anglais du titre (gardé : l'outil egm s'en sert) ; mention « Drafted with EGM » (gardée : demandée par egm). |

## Relecteurs « prêt à coder » et « détails du code » (constats fusionnés)

Verdict des deux : **pas prêt** tel qu'écrit. Tous les constats ont été vérifiés dans le code (HEAD `a367eb7`).

| # | Gravité | Constat | Traitement en version 4 |
|---|---|---|---|
| R1 | Bloquant | Tranche 1.4 supprime `src/ui/theme.ts` (12 fichiers l'importent) et `src/i18n/index.ts` (3 fichiers) sans les lister. | Les deux deviennent des relais vers core jusqu'à la disparition de leur dernier utilisateur (2.5 et 4.4). |
| R2 | Bloquant | `useApp()` (`s, update, get, tr, pal, scale, buzz, toast…`) utilisé par 14 fichiers : aucune interface pendant la migration. | `useApp()` reste une façade qui rend le même objet à partir des crochets core, jusqu'en 4.4 ; correspondance champ par champ écrite. |
| R3 | Bloquant | `@testing-library/react-native` installé en 5.2, après `flow.test.tsx` (4.5). | Installé en tranche 0 (et vérifié là, D4). |
| R4 | Bloquant | `screens/common.ts` (`gameName`, `winsText`) importé par History/Victory déplacés dans `scoring/` en 3.3, alors que la règle 3.4 l'interdit. | `src/scoring/format.ts` créé en 3.2 ; `common.ts` devient un relais. |
| R5 | Bloquant | Dépendances internes de `logic/` (ROUNDS, sheet, colors) sans destination ni nouvelles signatures. | Tableau de répartition fonction par fonction de `colors.ts`, `rules.ts`, `sheet.ts`, `game.ts`, `actions.ts`. |
| R6 | Bloquant | Tests portés « sans changer les résultats » incompatibles avec le découpage ; `persist.test` porté avant que sa cible existe. | Chaque test porté indique la fonction visée ; `persist.test` porté une seule fois, en 3.2. |
| R7 | Majeur | Pas de signature pour le magasin core (`createStore`), ni pour `createNav`. | Signatures TypeScript écrites. |
| R8 | Majeur | D5 incomplet : JSON invalide ? que voit l'utilisateur ? | Précisé : lecture ou analyse ratée → mode « lecture seule » en mémoire, bandeau permanent `data.unreadable`, aucune écriture. |
| R9 | Majeur | Gestion des panneaux (`PanelsProvider`, `isOpen`, Règles, saisie) sans destination ; états `tab`, `rtab`, `acc`, `gid`, `histN`. | Destination de chaque pièce écrite. |
| R10 | Majeur | Clés de texte non réparties (préfixes), `langs`/`locale`, `set.about` est dans `extra.json`, textes intermédiaires. | Règle par préfixe ; `langs`/`locale` dans core. |
| R11 | Majeur | `UpdateBanner` est monté par `AboutScreen` de core, pas par l'app ; le modèle en hériterait (contraire à CLAUDE.md §5). | Lié à D8 (retirer maintenant). Sans D8 : `AboutScreen` reçoit l'option `update` désactivée par défaut. |
| R12 | Majeur | Modèle (5.1) incomplet : icônes, nom de paquet, identifiant fictif, dépendances, `tsconfig` (profondeur 2 vs 3), `doctor` ne le vérifie pas, `package-lock.json`. | Liste complétée ; `extends` corrigé par le script de copie ; `doctor.mjs` étendu. |
| R13 | Majeur | Règle ESLint `import/no-restricted-paths` : zones non écrites ; fichier « interdit » d'exemple ferait échouer `lint`. | Zones écrites ; test via `ESLint#lintText` avec un `filePath` virtuel (aucun fichier sur disque). |
| R14 | Majeur | Données de référence et captures : production non décrite ; comparaison octet vs objet. | Script `scripts/ref-state.mjs` ; comparaison d'objets (Prettier reformate le JSON) ; captures par Playwright. |
| R15 | Majeur | `size.test.ts` : qu'affirme-t-il ? | Mesure et seuil : échoue au-delà de 2 Mo **pour un jeu sans photo** ; avec photos, affiche seulement la taille (D6). |
| R16 | Majeur | `peerDependencies` de core non listées. | Liste écrite, mise à jour dès la tranche 1. |
| R17 | Mineur | Libellés Créer/Réécrire faux (Home, Rules, nav.ts, store.ts) ; `storage.ts` exporte 3 fonctions ; collisions `export *` (`FontSize`) ; `save.full` propre au jeu ; deux `i18n.test.ts` ; format de la colonne FONCTIONNALITES ; cas de test de `nav.test`/`flow.test`. | Corrigés. |
