# Fiche de référence — Collection d'apps Android familiales

Ce fichier décrit les règles communes à **toutes** les apps de ce dépôt.
Claude Code le lit automatiquement à chaque session : respecte-le pour chaque modification
et chaque nouvelle app. Mets-le à jour quand une règle change (et dis-le-moi).

Le propriétaire du projet est débutant : explique simplement chaque action qu'il doit faire lui-même,
étape par étape, et demande confirmation avant toute modification importante.

---

## 1. Objectif

- Une collection d'apps Android, **une app par usage** (compteurs de points, outils, listes, jeux…).
- Usage familial au départ.
- Distribution **hors Play Store** : APK publiés sur **GitHub Releases** (dépôt public).
- Mise à jour **intégrée** dans chaque app.
- Coût : 0 €.

- Dépôt GitHub unique pour toutes les apps : `github.com/studio-outlap/apps` (public,
  déjà créé par le propriétaire, vide au départ, sans README ni licence).
  Ne jamais créer un nouveau dépôt pour une nouvelle app : l'ajouter dans `apps/`.
- Pas de licence open source : le code est visible mais reste la propriété de Studio Outlap.

## 2. Stack technique

- Expo (dernier SDK stable) + React Native + TypeScript.
- Monorepo avec npm workspaces.
- Android uniquement.
- Interface en français, simple, lisible, gros boutons.
- Fonctionnement hors ligne par défaut (données locales, AsyncStorage).
  Le réseau ne sert qu'à la vérification des mises à jour, sauf besoin explicite d'une app.

## 3. Structure du dépôt

```
/
├── CLAUDE.md                 ← cette fiche
├── packages/
│   ├── core/                 ← socle commun à TOUTES les apps (sans logique métier)
│   └── <module>/             ← modules optionnels partagés (ex. scoring)
├── apps/                     ← une app par dossier, rangées par type
│   ├── game/                 ← jeux et compteurs de points
│   │   └── the-five-crowns/
│   └── tools/                ← outils (exemple, à créer quand une première app outil arrive)
│       └── <nom-app>/
├── templates/app/            ← modèle pour créer une nouvelle app
└── .github/workflows/        ← compilation et publication automatiques
```

- Les types (`game`, `tools`…) sont de simples dossiers de rangement : en anglais, minuscules,
  au pluriel sauf `game`. Un nouveau type n'est créé que lorsqu'une app en a besoin.
- Le nom d'une app (`<nom-app>`) doit être **unique dans tout le dépôt**, tous types confondus,
  car il sert aussi de préfixe de tag et de nom d'APK.

### packages/core (obligatoire dans chaque app)
- Thème clair/sombre et composants d'interface communs.
- Navigation.
- Stockage local.
- Écran « À propos » avec nom de l'app et numéro de version.
- Module de mise à jour intégrée (voir section 5).

**Règle :** pas de logique métier dans core. Une fonctionnalité n'est déplacée dans core
ou dans un module partagé que si **au moins deux apps** en ont besoin.

### packages/<module> (optionnels)
- Créés seulement quand plusieurs apps partagent une même logique
  (ex. `packages/scoring` : joueurs, manches, totaux, historique).

## 4. Identité de chaque app

| Élément | Règle |
|---|---|
| Nom du dossier | `apps/<type>/<nom-app>` en **anglais**, minuscules avec tirets (ex. `apps/game/the-five-crowns`) |
| Identifiant de package | `com.studio_outlap.<nomapp>` (minuscules, sans tiret ni point dans `<nomapp>`) — **ne change JAMAIS** après la première version |
| Préfixe de tag | `<nom-app>-v` (ex. `the-five-crowns-v1.2.0`) |
| Nom de l'APK | `<nom-app>-<version>.apk` |
| Version | `X.Y.Z` ; le `versionCode` est incrémenté automatiquement à chaque version |

Changer l'identifiant de package ou la clé de signature casse les mises à jour :
la famille devrait désinstaller puis réinstaller l'app.

**Pourquoi `studio_outlap` avec un tiret bas :** Android interdit le tiret (`-`) dans un
identifiant de package. `studio-outlap` s'écrit donc `studio_outlap` (le tiret bas est autorisé).
Le préfixe est passé de `com.studiooutlap` à `com.studio_outlap` le 08/12/2026, à la demande du
propriétaire, alors qu'aucun membre de la famille n'avait encore installé d'app : c'était la
dernière occasion de le faire sans casser les mises à jour. Il ne change plus.

### Règle de nommage : technique en anglais, affichage en français

Chaque app a **deux noms**, et il ne faut pas les confondre :

| | Langue | Sert à | Exemple |
|---|---|---|---|
| Nom technique (`<nom-app>`) | **anglais**, minuscules, tirets | dossier, préfixe de tag, nom d'APK | `the-five-crowns` |
| Identifiant de package | **anglais**, minuscules, sans tiret (tiret bas dans `studio_outlap`) | identité Android, définitive | `com.studio_outlap.thefivecrowns` |
| Nom affiché | **français** | ce que la famille voit sur le téléphone | `Les 5 Rois` |

**Avant de créer une app, un dossier, un dépôt ou un identifiant, Claude Code
demande toujours le nom au propriétaire** et lui **propose un nom technique en anglais**
(ainsi que l'identifiant de package correspondant), en expliquant en une phrase ce que
chacun deviendra. Il attend la réponse : il n'invente jamais un nom tout seul.

Le nom technique et l'identifiant de package **ne changent plus** après la première
version publiée en PROD. Le nom affiché, lui, peut être modifié à tout moment.

### Deux variantes par app : TEST et PROD

Chaque app existe en deux variantes, construites à partir du même code
(une variable `APP_VARIANT` = `test` ou `prod` dans `app.config`) :

| | PROD (famille) | TEST (propriétaire uniquement) |
|---|---|---|
| Identifiant de package | `com.studio_outlap.<nomapp>` | `com.studio_outlap.<nomapp>.test` |
| Nom affiché | `Les 5 Rois` | `Les 5 Rois TEST` |
| Icône | normale | même icône avec un bandeau « TEST » bien visible |
| Bandeau dans l'app | aucun | bandeau discret « Version de test · <commit> » |
| Préfixe de tag | `<nom-app>-v` (ex. `the-five-crowns-v1.2.0`) | `<nom-app>-test-` (ex. `the-five-crowns-test-42`) |
| Type de release GitHub | release normale | **pre-release** |
| Nom de l'APK | `<nom-app>-<version>.apk` | `<nom-app>-test-<numéro>.apk` |

- Les deux variantes s'installent **côte à côte** sur le même téléphone (identifiants différents).
- Leurs données sont **séparées** : tester ne touche jamais aux parties enregistrées dans la version PROD.
- Seul le propriétaire installe la variante TEST. La famille n'a que la PROD.

## 5. Mise à jour intégrée

Fonctionnement commun, fourni par `packages/core` :

1. Au démarrage (au maximum une fois par jour), l'app interroge l'API GitHub Releases
   du dépôt public : `https://api.github.com/repos/studio-outlap/apps/releases`.
2. Elle ne regarde que les releases de **son** préfixe de tag :
   la variante PROD ne voit que les releases normales `<nom-app>-v*`,
   la variante TEST ne voit que les pre-releases `<nom-app>-test-*`.
3. Elle compare avec sa version installée.
4. Si une version plus récente existe : message « Nouvelle version disponible »
   + notes de version + bouton « Mettre à jour ».
5. Au clic : téléchargement de l'APK avec progression, puis ouverture de l'installeur Android.
6. Permission `REQUEST_INSTALL_PACKAGES`. Si « installer des apps inconnues » n'est pas autorisé,
   expliquer simplement comment l'activer.
7. **Jamais bloquant** : sans réseau ou en cas d'erreur, l'app fonctionne normalement.

## 6. Compilation et publication (GitHub Actions)

Un seul dépôt, deux branches :

- `develop` : branche de travail. Tout le développement se fait ici.
- `main` : ce qui est en PROD. On n'y pousse jamais directement : on y arrive par la promotion.

### Workflow 1 — Build TEST (automatique)
- Déclenché à chaque push sur `develop`.
- Détecte quelles apps ont changé (dossier de l'app, ou `packages/` qui les concerne toutes).
- Pour chaque app concernée : compile la variante TEST, la signe, publie une **pre-release**
  `<nom-app>-test-<numéro>` avec l'APK et la liste des changements.
- Le propriétaire reçoit la mise à jour dans l'app TEST sur son téléphone et valide.
- Ne garder que les 5 dernières pre-releases TEST par app (supprimer les plus anciennes).

### Workflow 2 — Promotion en PROD (sur validation du propriétaire)
- Deux déclencheurs, qui mènent à la même promotion :
  - `workflow_dispatch`, lancé par Claude Code (`gh workflow run`) après le dialogue de validation ;
  - `issue_comment` : commentaire `/valider` du propriétaire sur la fiche de validation
    (voir « Fiches de validation »).
- Paramètres : l'app à promouvoir et le type de version (correctif, nouveautés, grosse version →
  incrément `Z`, `Y` ou `X`). Par défaut, si non précisé : correctif (`Z`).
- Promeut **exactement le commit validé en TEST** (celui de la dernière pre-release de l'app),
  pas un commit plus récent.
- Étapes : fusion de ce commit dans `main` → compilation de la variante PROD → signature →
  release normale `<nom-app>-vX.Y.Z` avec notes de version (reprises des changements testés).
- **Pas d'approbation manuelle supplémentaire dans GitHub** : la validation du propriétaire,
  c'est sa confirmation dans Claude Code ou son `/valider` sur la fiche.
  Quand c'est Claude Code qui lance la promotion, il suit son exécution jusqu'au bout.
- **Garde-fous automatiques** : avant de publier, le workflow lance les tests automatiques et
  vérifie la compilation. Si un contrôle échoue, rien n'est publié et Claude Code prévient
  le propriétaire.
- Dès la publication, les apps PROD de la famille proposent la mise à jour.
- Ne jamais promouvoir sans que le propriétaire l'ait demandé explicitement pour cette app.
- Jamais de clé ou de jeton GitHub dans une app (les APK sont publics) : la promotion
  ne peut pas être déclenchée depuis le téléphone.

### Workflow 3 — Retour arrière (si une version PROD pose problème)
- Déclenché par Claude Code sur demande (« reviens à la version précédente de <app> »).
- Republie le code de la version PROD précédente avec un nouveau numéro de version
  (Android refuse d'installer une version plus ancienne), pour que la famille reçoive
  la correction par la mise à jour habituelle.

### Dialogue de validation (obligatoire)

Claude Code mène la validation lui-même, en posant les questions avec son outil de question
à choix (boutons cliquables), pas seulement dans le texte :

1. **Après chaque version TEST publiée**, Claude Code prévient :
   « La version TEST n°<numéro> de <app> est disponible sur ton téléphone. Changements : … »
   puis demande : **« As-tu testé ? Est-ce que je passe cette version en prod ? »**
   avec les choix : `Oui, passer en prod` · `Pas encore testé` · `Non, il y a un problème`.
   - `Pas encore testé` → il attend et redemandera plus tard.
   - `Non, il y a un problème` → il demande ce qui ne va pas et corrige sur `develop`.
2. **Quand le propriétaire valide** (par le bouton ou en écrivant « c'est validé »),
   Claude Code affiche un récapitulatif et redemande une confirmation finale :
   « Je vais publier en PROD : <app> version X.Y.Z, basée sur la version TEST n°<numéro>
   (commit <sha court>). Changements : … La famille recevra la mise à jour. Je confirme ? »
   avec les choix : `Oui, publier` · `Non, annuler`.
   Une phrase ambiguë (« ça a l'air bien », « ok je verrai ») ne vaut **pas** validation :
   Claude Code pose la question.
3. **Après la publication**, Claude Code confirme : « C'est fait : <app> X.Y.Z est en prod,
   la famille verra la mise à jour à la prochaine ouverture de l'app. »
   En cas d'échec : ce qui a bloqué, et le fait que rien n'a été publié.

### Tableau de bord (suivi visuel)

Le propriétaire doit voir d'un coup d'œil où en est chaque app.

**1. Sur GitHub : le README du dépôt sert de tableau de bord**, mis à jour automatiquement
par les workflows (commit sur `main` par le bot, uniquement dans le bloc délimité
`<!-- DASHBOARD:START -->` / `<!-- DASHBOARD:END -->`). Lisible sur ordinateur et sur
l'app GitHub du téléphone.
- En haut : les badges d'état des workflows (Build TEST, Promotion PROD) : vert = OK, rouge = échec.
- Un tableau, une ligne par app :

| App | PROD (famille) | TEST (en cours) | État | Dernière action |
|---|---|---|---|---|
| Les 5 Rois | 1.2.0 · 05/12 | n°43 · 07/12 | 🟡 En test | Build TEST réussi · 07/12 18:20 |

- États possibles, toujours avec la même pastille :
  - 🔵 À jour : la version TEST est identique à la PROD, rien en attente.
  - 🟠 Build en cours : une version TEST ou PROD est en fabrication.
  - 🟡 En test : une version TEST attend la validation du propriétaire.
  - 🟢 En prod : version publiée, la famille la reçoit.
  - 🔴 Échec : un build ou des tests ont échoué (rien n'a été publié).
- Sous le tableau, pour chaque app en test : la liste des changements pas encore en PROD.

**2. Dans Claude Code : un point d'étape à la demande**
- Quand le propriétaire demande « où on en est ? », et au début de chaque session,
  Claude Code affiche ce même tableau (calculé à partir des releases et des workflows GitHub)
  et indique la prochaine action attendue (ex. « Les 5 Rois TEST n°43 attend ta validation »).
- Pendant un build, Claude Code suit le workflow et annonce chaque étape :
  fabrication → tests → publication → terminé (ou échec, avec la raison).

### Fiches de validation (issues GitHub) — utilisées par le tableau de bord Claude

Le propriétaire suit et valide aussi depuis un tableau de bord dans Claude (artifact), qui passe
par son connecteur GitHub. Ce connecteur lit les releases, les tags, les commits et les issues,
et peut commenter une issue, mais **il ne voit pas les workflows GitHub Actions**.
Toute l'information doit donc être visible dans les releases et les issues :

- **À chaque version TEST publiée**, le workflow crée une issue :
  titre `Valider <Nom affiché> TEST n°<numéro>`, label `validation` + `app:<nom-app>`,
  corps : lien de la pre-release, commit, liste des changements depuis la dernière PROD.
  L'issue TEST précédente encore ouverte pour la même app est fermée (« remplacée par n°… »).
- **Labels d'état** tenus à jour par les workflows sur cette issue (un seul à la fois) :
  `etat:build` (fabrication) · `etat:en-test` (attend la validation) ·
  `etat:promotion` (mise en prod en cours) · `etat:en-prod` (publiée) · `etat:echec` (échec).
- **Échec d'un build ou des tests** : le workflow commente l'issue de l'app avec la raison
  et met `etat:echec`.
- **Validation** : un commentaire `/valider` sur l'issue déclenche la promotion en PROD
  (workflow sur l'événement `issue_comment`), **uniquement si son auteur est le propriétaire
  du dépôt** (`studio-outlap`) ; tout autre auteur est ignoré. Le workflow répond aussitôt
  « Validation prise en compte, mise en prod en cours », puis « Publié : <app> X.Y.Z » avec
  le lien de la release, met `etat:en-prod` et ferme l'issue.
- **Refus** : un commentaire `/refuser <raison>` du propriétaire met l'issue en `etat:echec`
  avec la raison, sans rien publier.

Ce mécanisme et le dialogue de validation dans Claude Code mènent au même workflow de promotion.

### Ce que le propriétaire dit à Claude Code
- « Modifie X dans <app> » → Claude Code travaille sur `develop`, pousse, la version TEST arrive sur le téléphone.
- « C'est validé, passe <app> en prod » → Claude Code lance la promotion et confirme quand
  la version PROD est publiée.
- « Reviens à la version précédente de <app> » → Claude Code lance le retour arrière.

## 7. Signature et sécurité

- **Une seule clé de signature** (keystore) pour toutes les apps.
- Stockée uniquement dans les **secrets GitHub** (keystore en base64 + mots de passe).
- **Jamais** dans le code ni dans l'historique git. Le dépôt est public.
- La même clé signe les variantes TEST et PROD.
- Une **copie de sauvegarde** de la clé est conservée hors du dépôt par le propriétaire.
  Clé perdue = mises à jour impossibles et enregistrement Google impossible.
- Clé créée le 07/12/2026, alias `studio-outlap`, RSA 4096, valable jusqu'au 24/04/2054.
- Secrets GitHub attendus : `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`.
- Empreinte SHA-256 de la clé : `91:75:39:EA:FC:E3:D9:84:7F:D9:1D:81:78:5C:91:52:14:2C:39:7E:15:58:D2:57:5C:C9:69:B3:A6:7B:BA:CB`
- Avant chaque push : vérifier qu'aucun secret (clé, mot de passe, token) n'est commité.

### Qualité et revue de code (gratuit)

**Pendant que Claude Code écrit le code**
- Plugin officiel `security-guidance` installé au niveau du projet
  (`/plugin install security-guidance@claude-plugins-official`, portée « project »).
- Fichier `.claude/claude-security-guidance.md` décrivant les risques propres à ce projet :
  dépôt et APK publics (aucun secret, jeton ou clé dans le code ni dans une app) ;
  la mise à jour intégrée ne télécharge que depuis les releases de `studio-outlap/apps` en HTTPS ;
  le workflow `issue_comment` ne réagit qu'au propriétaire `studio-outlap` ;
  workflows avec permissions minimales, jamais de code de fork exécuté avec des secrets.
- Avant chaque promotion en PROD : lancer `/security-review` et corriger ce qu'il trouve.

**Outils dans le projet**
- ESLint avec la config officielle Expo (`npx expo lint`, `eslint-config-expo`, format flat).
- Prettier pour le formatage (`eslint-config-prettier` pour éviter les conflits).
- TypeScript en mode `strict`.
- Tests avec `jest-expo` : au minimum sur la logique métier (calculs de points, règles du jeu)
  et sur la comparaison de versions de la mise à jour intégrée.
- `npx expo-doctor` pour vérifier la cohérence des dépendances Expo.
- Scripts racine : `lint`, `format`, `typecheck`, `test`, et `check` qui lance tout.

**Contrôles automatiques dans les workflows**
- Le build TEST et la promotion PROD lancent d'abord `check` (lint, format, types, tests, expo-doctor).
  Si un contrôle échoue : rien n'est publié, la fiche de validation passe en `etat:echec`
  avec la raison.
- Actions GitHub épinglées sur une version précise, `permissions:` minimales dans chaque workflow.

**Sur GitHub (gratuit pour un dépôt public), à activer dans Settings → Security**
- Dependabot : alertes de sécurité et mises à jour automatiques des dépendances
  (regroupées, une fois par semaine, vers `develop`).
- Détection des secrets + protection au push (bloque un push contenant une clé).
- CodeQL (analyse du code JavaScript/TypeScript et des workflows).

**Non utilisés pour l'instant**
- Plugin `code-review` : il relit des pull requests, or ce projet n'en utilise pas
  (travail sur `develop`, promotion vers `main`). À reconsidérer si quelqu'un d'autre contribue.
- Skill de design (ex. Impeccable) : sujet design, pas qualité du code ; à ajouter séparément.

## 8. Créer une nouvelle app

1. Demander le nom au propriétaire et lui proposer un nom technique en anglais
   + l'identifiant de package (voir « Règle de nommage » en section 4). Attendre sa réponse.
2. Choisir le type (`game`, `tools`…) et copier `templates/app/` vers `apps/<type>/<nom-app>`.
3. Définir le nom affiché et l'icône.
4. Brancher `packages/core` (mise à jour, thème, « À propos ») — déjà fait dans le modèle.
5. Ajouter l'app à la liste de la section 10.
6. Pousser sur `develop` : la première version TEST arrive sur le téléphone du propriétaire.
7. Après validation, promouvoir en PROD (`<nom-app>-v1.0.0`).
8. Donner au propriétaire le lien de téléchargement à envoyer à la famille.

## 9. Installation par la famille

1. Ouvrir le lien de téléchargement sur le téléphone Android.
2. Autoriser l'installation depuis cette source si le téléphone le demande.
3. Installer.
4. Ensuite, les mises à jour se font depuis l'app (« Mettre à jour »).

## 10. Liste des apps

| App | Dossier | Identifiant de package | Dernière version |
|---|---|---|---|
| Compteur de points Les 5 Rois | `apps/game/the-five-crowns` | `com.studio_outlap.thefivecrowns` | 1.0.2 (versions 1.0.0 et 1.0.1 : ancien identifiant `com.studiooutlap.thefivecrowns`, abandonné) |

## 11. Quand sortir une app dans son propre dépôt

Par défaut, toute nouvelle app va dans ce dépôt. Ne crée jamais un dépôt séparé de toi-même.
**Préviens le propriétaire** et propose de sortir une app dans son propre dépôt seulement si :

- l'app devient un **produit commercial** dont le code doit rester **privé**
  (ce dépôt est public pour les mises à jour) ;
- **une autre personne** doit travailler sur cette app sans accéder aux autres ;
- l'app utilise une **technologie différente** (iPhone, site web, serveur…) ;
- l'app devient **beaucoup plus grosse** que les autres, avec son propre rythme de versions.

Ranger les apps par type n'est **pas** une raison : les dossiers `apps/<type>/` suffisent.

En cas de séparation : conserver l'historique git, le même identifiant de package et la même clé
de signature, et prévoir comment les apps déjà installées trouveront leurs mises à jour
à la nouvelle adresse (une dernière version publiée ici qui pointe vers le nouveau dépôt).

## 12. Google (plus tard)

- Aujourd'hui, une app téléchargée directement (hors store) n'a **pas** besoin d'être enregistrée
  chez Google.
- Google prévoit d'étendre la validation des développeurs à toutes les apps à partir de 2027.
  Ce jour-là : créer un compte gratuit « distribution limitée » sur l'Android Developer Console
  (jusqu'à 50 appareils par app), puis enregistrer chaque identifiant de package avec l'empreinte
  SHA-256 de la clé (section 7), par ex. `com.studio_outlap.thefivecrowns`. Les variantes TEST
  (`com.studio_outlap.<nomapp>.test`) sont des apps distinctes pour
  Google : elles devront aussi être enregistrées et comptent dans le plafond d'apps.
- Si un jour une app doit être publique : compte Google Play (25 $ une fois).
- Références :
  - https://developer.android.com/developer-verification?hl=fr
  - https://developer.android.com/developer-verification/guides/limited-distribution?hl=fr
  - https://developer.android.com/developer-verification/guides/faq?hl=fr
