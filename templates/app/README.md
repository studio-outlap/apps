# Modèle d'application

Point de départ de chaque nouvelle app. Il contient ce qui est commun à toutes les apps,
branché et vérifié par `npm run check` : les deux variantes TEST et PROD, le thème clair
et sombre, les 8 langues, les réglages (thème, langue, taille du texte, confort), l'écran
« À propos », le bandeau TEST, l'enregistrement sur le téléphone avec sa protection
(données illisibles = rien n'est écrasé), le message « Mémoire pleine » et la permission
`REQUEST_INSTALL_PACKAGES` bloquée (mises à jour uniquement par Google Play).

**Avant tout (CLAUDE.md, sections 4 et 8) :** demander son nom au propriétaire et lui
proposer un nom technique en anglais et l'identifiant de package. Ne jamais inventer un
nom seul.

## Créer une app à partir du modèle

1. Copier ce dossier vers `apps/<type>/<nom-app>` (ex. `apps/tools/shopping-list`).
2. Changer, dans la copie :
   - `package.json` : `name` → `@studio-outlap/<nom-app>` ;
   - `app.config.ts` : `APP_SLUG` (`<nom-app>`), `DISPLAY_NAME` (nom affiché en
     français), `DEV_DISPLAY_NAME` (nom de la variante DEV, le même que sa fiche Google Play),
     `PACKAGE` (`com.studio_outlap.<nomapp>`, sans tiret) ;
   - `test/app-config.test.ts` : l'identifiant attendu (`templateapp` → `<nomapp>`) ;
   - `src/store.ts` : `STORE_KEY` → `<nom-app>.state.v1` ;
   - `src/style.ts` : la couleur principale ;
   - `src/strings.json` : le titre et les textes de l'accueil ;
   - `assets/icon.png` et `assets/icon-test.png` (même icône avec le bandeau « TEST ») ;
   - `tsconfig.json` : `"extends": "../../tsconfig.base.json"` devient
     `"../../../tsconfig.base.json"` (un dossier de plus).
3. Lancer `npm install` à la racine (pour inscrire la nouvelle app), puis `npm run check`.
4. Ajouter l'app à la liste de la section 10 de `CLAUDE.md`.

## Ce qui va où

- `packages/core` : ce qui sert à toutes les apps (thème, composants, navigation,
  enregistrement, traductions, réglages, À propos). Pas de logique métier.
- `src/` de l'app : ses écrans, ses données (`src/store.ts`), ses textes.
- Une logique partagée par **au moins deux apps** peut devenir un module dans
  `packages/` (ex. `src/scoring/` de Les 5 Rois le jour où un deuxième compteur arrive).

Le modèle n'est jamais compilé ni publié : il est seulement vérifié (`npm run check`).
