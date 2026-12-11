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
- **Distribution uniquement par Google Play** (décision du propriétaire du 09/12/2026) :
  compte développeur **personnel**, en **test fermé** pour la famille et les amis.
  Publication publique seulement si un jour **12 testeurs** restent inscrits au test fermé
  pendant **14 jours** d'affilée (règle Google pour les comptes personnels), puis demande
  d'accès à la production auprès de Google.
- Les testeurs sont gérés par des **groupes Google**, un groupe par app et par variante :
  | App | PROD (famille et amis) | DEV (variante TEST, propriétaire) |
  |---|---|---|
  | Les 5 Rois | `the-five-crowns@studio-outlap.com` | `the-five-crowns-dev@studio-outlap.com` |
  Ajouter ou retirer un testeur = l'ajouter ou le retirer du groupe, rien à changer dans Play.
- Plus aucun APK distribué par GitHub Releases. Les mises à jour arrivent par Google Play.
- Coût : 25 $ une fois (compte Google Play Console), puis 0 €.

- Dépôt GitHub unique pour toutes les apps : `github.com/studio-outlap/apps` (public pour
  l'instant ; il pourrait devenir privé, voir section 7).
  Ne jamais créer un nouveau dépôt pour une nouvelle app : l'ajouter dans `apps/`.
- Pas de licence open source : le code est visible mais reste la propriété de Studio Outlap.
- **Domaines** (décision du propriétaire du 11/12/2026) : **`studio-outlap.com` est le domaine
  principal**, pour tout (site, pages publiques, adresses e-mail). `studio-outlap.fr` ne sert qu'à
  protéger le nom ; il sera plus tard redirigé vers le `.com`. Ne jamais publier une adresse en
  `.fr`. Les deux domaines sont chez OVH, leur DNS chez Cloudflare.

## 2. Stack technique

- Expo (dernier SDK stable) + React Native + TypeScript.
- Monorepo avec npm workspaces.
- Android uniquement.
- Interface en français, simple, lisible, gros boutons.
- Fonctionnement hors ligne par défaut (données locales, AsyncStorage).
  Pas de réseau, sauf besoin explicite d'une app (les mises à jour passent par Google Play).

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
├── site/studio-outlap.com/   ← pages publiques (politiques de confidentialité), Worker Cloudflare
└── .github/workflows/        ← compilation et publication automatiques
```

- Les types (`game`, `tools`…) sont de simples dossiers de rangement : en anglais, minuscules,
  au pluriel sauf `game`. Un nouveau type n'est créé que lorsqu'une app en a besoin.
- Le nom d'une app (`<nom-app>`) doit être **unique dans tout le dépôt**, tous types confondus,
  car il sert aussi de préfixe de tag et de nom de fichier AAB.

### packages/core (obligatoire dans chaque app)
- Thème clair/sombre et composants d'interface communs.
- Navigation.
- Stockage local.
- Écran « À propos » avec nom de l'app et numéro de version.
- Pas de module de mise à jour intégrée : retiré le 09/12/2026 (voir section 5).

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
| Fichier envoyé à Google Play | AAB `<nom-app>-<version>.aab` (plus d'APK distribué) |
| Version | `X.Y.Z` ; le `versionCode` augmente automatiquement à chaque version (Google Play refuse un `versionCode` déjà utilisé) |

Changer l'identifiant de package ou la clé de signature casse les mises à jour :
la famille devrait désinstaller puis réinstaller l'app.

**Pourquoi `studio_outlap` avec un tiret bas :** Android interdit le tiret (`-`) dans un
identifiant de package. `studio-outlap` s'écrit donc `studio_outlap` (le tiret bas est autorisé).
Le préfixe est passé de `com.studiooutlap` à `com.studio_outlap` le 08/12/2026, à la demande du
propriétaire, alors qu'aucun membre de la famille n'avait encore installé d'app. Il ne change plus :
sur Google Play, un identifiant est **définitif dès la première publication** (même en test).

### Règle de nommage : technique en anglais, affichage en français

Chaque app a **deux noms**, et il ne faut pas les confondre :

| | Langue | Sert à | Exemple |
|---|---|---|---|
| Nom technique (`<nom-app>`) | **anglais**, minuscules, tirets | dossier, préfixe de tag, nom du fichier AAB, groupes Google | `the-five-crowns` |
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
| Nom affiché | `Les 5 Rois` | `The Five Crowns DEV` (`DEV_DISPLAY_NAME`, le même nom que la fiche Play DEV ; décision du 11/12/2026) |
| Icône | normale | même icône avec un bandeau « TEST » bien visible |
| Bandeau dans l'app | aucun | bandeau discret « Version de test · <commit> » |
| Préfixe de tag | `<nom-app>-v` (ex. `the-five-crowns-v1.2.0`) | `<nom-app>-test-` (ex. `the-five-crowns-test-42`) |
| Type de release GitHub (journal, sans fichier) | release normale | **pre-release** |
| Google Play | fiche « The Five Crowns » `com.studio_outlap.<nomapp>`, **test fermé** du groupe PROD | fiche distincte « The Five Crowns DEV » `com.studio_outlap.<nomapp>.test`, **test interne** du groupe DEV, envoi automatique |
| Testeurs | `<nom-app>@studio-outlap.com` | `<nom-app>-dev@studio-outlap.com` |

- Les deux variantes s'installent **côte à côte** sur le même téléphone (identifiants différents).
- Pour Google Play, ce sont **deux apps distinctes** (deux fiches dans la Play Console).
  La variante TEST ne sort jamais du test interne.
- Leurs données sont **séparées** : tester ne touche jamais aux parties enregistrées dans la version PROD.
- Seul le propriétaire installe la variante TEST. La famille n'a que la PROD.

## 5. Mises à jour (par Google Play)

- Les mises à jour arrivent **uniquement par Google Play**, comme pour n'importe quelle app :
  le testeur la reçoit automatiquement ou depuis le Play Store.
- Règle Google Play vérifiée le 09/12/2026 : une app distribuée par Google Play ne doit pas se
  modifier, se remplacer ou se mettre à jour autrement que par Google Play ; la permission
  `REQUEST_INSTALL_PACKAGES` est réservée aux apps dont le rôle principal est d'installer
  d'autres apps, et jamais pour se mettre à jour elle-même (risque : app retirée, compte suspendu).
- Donc : le module de mise à jour par GitHub (`update.ts`, la bannière « Nouvelle version
  disponible ») et la permission `REQUEST_INSTALL_PACKAGES` sont **supprimés** (décision du
  propriétaire du 09/12/2026, D8 de `docs/designs/the-five-crowns.md` : le module ne pouvait plus
  rien livrer). La permission est bloquée dans `app.config.ts` (`blockedPermissions`) et un test
  le vérifie. Les téléphones qui ont la 1.0.2 gardent leur ancien module jusqu'à leur passage
  à la version Google Play. Ne jamais le réintroduire.
- On garde l'écran **« À propos »** (nom de l'app, numéro de version, commit pour la variante TEST).

## 6. Compilation et publication (GitHub Actions)

> ⚠️ **État réel au 11/12/2026 — à lire avant tout :**
> - `build-test.yml` fabrique la variante DEV à chaque push sur `develop` :
>   - l'**AAB** signé avec la **clé d'envoi** (secrets `PLAY_UPLOAD_KEYSTORE_*` obligatoires : sans
>     eux, le build s'arrête en erreur), téléchargeable 7 jours dans l'onglet Actions ;
>   - l'**envoi sur Google Play**, piste `internal` de la fiche DEV uniquement, quand la variable
>     `PLAY_DEV_ENVOI` vaut `oui` (c'est le cas depuis le 11/12/2026 : TEST n°20, premier envoi
>     automatique réussi, connexion sans clé). La version TEST s'installe **par le Play Store**.
>   - **Plus d'APK** depuis le 11/12/2026 (étapes provisoires retirées une fois l'envoi vers Play
>     vérifié sur un téléphone).
> - Google refuse le **tout premier envoi** d'une app par l'API : le premier AAB de chaque fiche
>   est envoyé **à la main** dans la Play Console (voir section 12), les suivants par le workflow.
> - `promote-prod.yml` (`/valider`) est **arrêté** : il ne publie plus rien et répond seulement
>   sur la fiche que la mise en prod est suspendue. `/refuser` fonctionne toujours.
>   La promotion PROD complète (tag `<nom-app>-vX.Y.Z`, fusion dans `main`) n'existe pas encore.
> - **Test fermé PROD** (décision du propriétaire du 11/12/2026 : **test autorisé, production
>   interdite**) : `build-test.yml`, **lancé à la main seulement** (entrée `prod_test` = `essai`
>   ou `envoi`, jamais sur un push), fabrique l'AAB PROD (`com.studio_outlap.<nomapp>`) signé avec
>   la clé d'envoi et l'envoie sur une **piste de test** de la fiche PROD (`PLAY_PROD_PISTE`,
>   `alpha` = test fermé par défaut) avec le groupe `<nom-app>@studio-outlap.com` comme testeurs
>   (`scripts/play-test-prod.mjs`). `essai` = essai à blanc (lecture seule, rien n'est envoyé) ;
>   `envoi` exige en plus `PLAY_PROD_TEST_ENVOI` = `oui`. **Jamais la piste « production »** ni
>   aucune demande d'accès à la production : le script le refuse et le compte de service n'en a
>   pas le droit.
> - **État du test fermé PROD au 11/12/2026** : le premier AAB PROD de Les 5 Rois (1.0.3,
>   versionCode 25, artefact de l'essai à blanc « Build TEST » n°25) a été **déposé à la main**
>   par le propriétaire sur la piste **Alpha** (test fermé) : pays France, testeurs
>   `the-five-crowns@studio-outlap.com`, adresse de commentaires `contact@studio-outlap.com`,
>   **envoyé pour examen** à Google. `PLAY_PROD_TEST_ENVOI` = `oui` : les versions PROD
>   suivantes partent en test fermé par « Build TEST » lancé **depuis `develop`**, mode
>   `envoi` (versionCode toujours supérieur à 25). **Rien en production sans l'accord explicite
>   du propriétaire.**
> - Le retour arrière (workflow 3) n'existe pas encore.
> - `play-listing.yml` (décision du propriétaire du 11/12/2026) envoie les **fiches Play Store**
>   (textes, icône, image de présentation, captures) par l'API : DEV automatiquement quand
>   `play-store/` change sur `develop` (essai à blanc tant que `PLAY_FICHES_DEV_ENVOI` ≠ `oui`),
>   et PROD de la même façon avec sa propre variable `PLAY_FICHES_PROD_ENVOI` (essai à blanc tant
>   qu'elle ≠ `oui`). Il ne touche **jamais** aux versions (section 12).
> - Les versions 1.0.0 à 1.0.2 de Les 5 Rois ont été publiées en APK sur GitHub avant cette décision.

Un seul dépôt, deux branches :

- `develop` : branche de travail. Tout le développement se fait ici.
- `main` : ce qui est en PROD. On n'y pousse jamais directement : on y arrive par la promotion.
  **Seule exception** : le bot des workflows (`github-actions[bot]`) commite le tableau de bord
  (bloc `DASHBOARD` du README) directement sur `main`.
- Les workflows `issue_comment` et `workflow_dispatch` ne s'exécutent que depuis la branche par
  défaut (`main`) : un fichier de workflow doit être identique sur `main` et sur `develop`.

### Principe (cible avec Google Play)
- Le build produit un **AAB** (Android App Bundle), pas un APK. Google Play ne distribue que des AAB.
- L'AAB est signé avec la **clé d'envoi** (upload key). **Play App Signing** est activé :
  Google garde la clé de distribution et signe ce qu'il envoie aux téléphones (voir section 7).
- L'envoi vers Google Play se fait **par workflow**, au nom du compte de service Google
  `github-play@studio-outlap-play.iam.gserviceaccount.com`, **sans aucune clé** (décision du
  propriétaire du 11/12/2026) : **Workload Identity Federation**. GitHub donne au job d'envoi
  une attestation signée (« je suis tel workflow, de tel dépôt, sur telle branche ») ; Google la
  vérifie et donne en échange un accès temporaire (1 heure au plus). Rien à voler, rien à
  renouveler. Google n'accepte que le dépôt `studio-outlap/apps`, la branche `develop` et les
  deux workflows `build-test.yml` et `play-listing.yml` (règle posée par
  `scripts/creer-acces-sans-cle.sh`). **Jamais de clé JSON** de compte de service : Google la
  bloque par une règle de l'organisation, et on ne la contourne pas.
- Seuls les jobs qui parlent à Google (`play` et `prod-test` dans `build-test.yml`, `fiches` et
  `etat` dans `play-listing.yml`) ont la permission `id-token: write` ; un test le vérifie.
- Les **tags et releases GitHub restent comme journal des versions**, sans aucun APK ni AAB joint.

### Workflow 1 — Build TEST (automatique)
- Déclenché à chaque push sur `develop`.
- Détecte quelles apps ont changé (dossier de l'app, ou `packages/` qui les concerne toutes).
- Pour chaque app concernée : lance `check`, compile la variante TEST, la signe, crée une
  **pre-release** `<nom-app>-test-<numéro>` (journal : commit + liste des changements) et la
  fiche de validation.
- **Google Play (écrit le 11/12/2026)** : produire l'AAB DEV signé avec la clé d'envoi
  (versionCode = numéro de la version TEST, `github.run_number`, toujours croissant), vérifier
  son empreinte (variable `PLAY_UPLOAD_KEY_SHA256`) et son identifiant (`….test` obligatoire), puis
  l'envoyer sur la piste **`internal`** de la fiche `….test` avec l'action
  `r0adkll/upload-google-play` épinglée par SHA (v1.1.5), dans un job à part (`play`) qui se
  connecte à Google sans clé (`google-github-actions/auth` v3.0.0, épinglée par SHA).
  Jamais d'autre piste pour la DEV.
  Seulement depuis `develop`, après `check`. Le groupe DEV reçoit la mise à jour par le Play Store.
- **Test fermé PROD** (à la main seulement : onglet Actions → Build TEST → Run workflow, branche
  `develop`, `prod_test` = `essai` ou `envoi`, ou Claude Code par l'API) : pas de version TEST,
  `check`, puis AAB PROD (`com.studio_outlap.<nomapp>`, empreinte et identifiant vérifiés,
  versionCode = `github.run_number`, version = `version_prod` ou dernière PROD + 1 correctif),
  artefact `<nom-app>-prod-<n>-aab` (7 jours), puis job `prod-test` : piste `PLAY_PROD_PISTE`
  (`alpha` par défaut), testeurs `<nom-app>@studio-outlap.com` ajoutés (les groupes déjà là
  restent). Aucun tag ni release : ce n'est pas encore la promotion. **Jamais la production.**
  Lancé depuis une autre branche que `develop`, il s'arrête en erreur. Les entrées
  `prod_test`, `app_prod` et `version_prod` n'existent que dans la copie de `develop` de
  `build-test.yml` : choisir la branche `develop` dans « Run workflow ». La copie de `main`
  sera remise à l'identique avec l'accord du propriétaire (règle « identique sur main et develop »).
- Réglages GitHub (Settings → Secrets and variables → Actions) :
  | Nom | Type | Rôle |
  |---|---|---|
  | `PLAY_UPLOAD_KEYSTORE_BASE64` | secret | clé d'envoi, en base64 |
  | `PLAY_UPLOAD_KEYSTORE_PASSWORD` | secret | son mot de passe (alias fixe `studio-outlap-upload`) |
  | `PLAY_WIF_PROVIDER` | variable | fournisseur d'identité Google (`projects/<numéro>/locations/global/workloadIdentityPools/github-actions/providers/studio-outlap-apps`), affiché par `scripts/creer-acces-sans-cle.sh` |
  | `PLAY_SERVICE_ACCOUNT` | variable | `github-play@studio-outlap-play.iam.gserviceaccount.com` |
  | `PLAY_UPLOAD_KEY_SHA256` | variable | empreinte publique de la clé d'envoi (contrôle) |
  | `PLAY_DEV_ENVOI` | variable | `oui` pour activer l'envoi vers Play |
  | `PLAY_DEV_STATUT` | variable (facultative) | `draft` si Google répond « Only releases with status draft may be created on draft app » ; sinon absente (`completed`) |
  | `PLAY_FICHES_DEV_ENVOI` | variable | `oui` pour que `play-listing.yml` écrive la fiche DEV ; sinon essai à blanc seulement |
  | `PLAY_FICHES_PROD_ENVOI` | variable | `oui` pour que `play-listing.yml` écrive la fiche **PROD** (textes et images seulement) ; sinon essai à blanc seulement |
  | `PLAY_PROD_TEST_ENVOI` | variable | `oui` pour que le test fermé PROD (`prod_test` = `envoi`) envoie vraiment l'AAB PROD sur la piste de test ; sinon refusé. Décision du propriétaire |
  | `PLAY_PROD_PISTE` | variable (facultative) | piste de test de la fiche PROD : `alpha` (test fermé, par défaut) ou `internal` ; toute autre est refusée (`beta` = test ouvert public, `production`) |
  | `PLAY_PROD_STATUT` | variable (facultative) | `draft` si Google répond « Only releases with status draft may be created on draft app » pour la PROD ; sinon absente (`completed`) |
- Ne garder que les 5 dernières pre-releases TEST par app (supprimer les plus anciennes).

### Workflow 2 — Promotion en PROD (sur validation du propriétaire) — ⚠️ arrêté, à réécrire pour Play
- Deux déclencheurs, qui mènent à la même promotion :
  - `workflow_dispatch`, lancé par Claude Code (`gh workflow run`) après le dialogue de validation ;
  - `issue_comment` : commentaire `/valider` du propriétaire sur la fiche de validation
    (voir « Fiches de validation »).
- Paramètres : l'app à promouvoir et le type de version (correctif, nouveautés, grosse version →
  incrément `Z`, `Y` ou `X`). Par défaut, si non précisé : correctif (`Z`).
- Promeut **exactement le commit validé en TEST** (celui de la dernière pre-release de l'app),
  pas un commit plus récent.
- Étapes cibles : `check` → fusion de ce commit dans `main` → compilation de l'AAB PROD →
  signature avec la clé d'envoi → envoi dans le **test fermé** de la fiche PROD (groupe PROD) →
  release GitHub normale `<nom-app>-vX.Y.Z` (journal, notes reprises des changements testés).
- **Pas d'approbation manuelle supplémentaire dans GitHub** : la validation du propriétaire,
  c'est sa confirmation dans Claude Code ou son `/valider` sur la fiche.
  Quand c'est Claude Code qui lance la promotion, il suit son exécution jusqu'au bout.
- **Garde-fous automatiques** : avant de publier, le workflow lance les tests automatiques et
  vérifie la compilation. Si un contrôle échoue, rien n'est publié et Claude Code prévient
  le propriétaire.
- Ne jamais promouvoir sans que le propriétaire l'ait demandé explicitement pour cette app.
- Jamais de clé, de jeton GitHub ou de compte de service dans une app : la promotion
  ne peut pas être déclenchée depuis le téléphone.

### Workflow 3 — Retour arrière (si une version PROD pose problème) — n'existe pas encore
- Déclenché par Claude Code sur demande (« reviens à la version précédente de <app> »).
- Republie le code de la version PROD précédente avec un nouveau numéro de version
  (Google Play refuse un `versionCode` plus petit ou déjà utilisé), pour que les testeurs
  reçoivent la correction par la mise à jour habituelle.

### Dialogue de validation (obligatoire)

Claude Code mène la validation lui-même, en posant les questions avec son outil de question
à choix (boutons cliquables), pas seulement dans le texte :

> ⏸️ **Tant que la promotion vers Play n'existe pas** (décision du propriétaire du 09/12/2026) :
> Claude Code annonce la version TEST (numéro, changements, comment l'installer) mais ne pose
> **pas** la question « Est-ce que je passe cette version en prod ? ». Le dialogue ci-dessous
> reprend quand la publication vers Play existe.

1. **Après chaque version TEST publiée**, Claude Code prévient :
   « La version TEST n°<numéro> de <app> est disponible sur ton téléphone. Changements : … »
   puis demande : **« As-tu testé ? Est-ce que je passe cette version en prod ? »**
   avec les choix : `Oui, passer en prod` · `Pas encore testé` · `Non, il y a un problème`.
   - `Pas encore testé` → il attend et redemandera plus tard.
   - `Non, il y a un problème` → il demande ce qui ne va pas et corrige sur `develop`.
2. **Quand le propriétaire valide** (par le bouton ou en écrivant « c'est validé »),
   Claude Code affiche un récapitulatif et redemande une confirmation finale :
   « Je vais publier en PROD : <app> version X.Y.Z, basée sur la version TEST n°<numéro>
   (commit <sha court>). Changements : … Les testeurs recevront la mise à jour. Je confirme ? »
   avec les choix : `Oui, publier` · `Non, annuler`.
   Une phrase ambiguë (« ça a l'air bien », « ok je verrai ») ne vaut **pas** validation :
   Claude Code pose la question.
   **Tant que la promotion vers Play n'existe pas, Claude Code le dit et ne publie rien.**
3. **Après la publication**, Claude Code confirme : « C'est fait : <app> X.Y.Z est en prod,
   les testeurs la recevront par Google Play. »
   En cas d'échec : ce qui a bloqué, et le fait que rien n'a été publié.

### Tableau de bord (suivi visuel)

Le propriétaire doit voir d'un coup d'œil où en est chaque app.

**1. Sur GitHub : le README du dépôt sert de tableau de bord**, mis à jour automatiquement
par les workflows (commit sur `main` par le bot — seule exception à « jamais de push direct » —,
uniquement dans le bloc délimité `<!-- DASHBOARD:START -->` / `<!-- DASHBOARD:END -->`).
Lisible sur ordinateur et sur l'app GitHub du téléphone.
- En haut : les badges d'état des workflows (Build TEST, Promotion PROD) : vert = OK, rouge = échec.
- Un tableau, une ligne par app :

| App | PROD (famille) | TEST (en cours) | État | Dernière action |
|---|---|---|---|---|
| Les 5 Rois | 1.2.0 · 05/12 | n°43 · 07/12 | 🟡 En test | Build TEST réussi · 07/12 18:20 |

- États possibles, toujours avec la même pastille :
  - 🔵 À jour : la version TEST est identique à la PROD, rien en attente.
  - 🟠 Build en cours : une version TEST ou PROD est en fabrication.
  - 🟡 En test : une version TEST attend la validation du propriétaire.
  - 🟢 En prod : version publiée, les testeurs la reçoivent.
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
  corps : lien du journal (pre-release), commit, liste des changements depuis la dernière PROD.
  L'issue TEST précédente encore ouverte pour la même app est fermée (« remplacée par n°… »).
- **Labels d'état** tenus à jour par les workflows sur cette issue (un seul à la fois) :
  `etat:build` (fabrication) · `etat:en-test` (attend la validation) ·
  `etat:promotion` (mise en prod en cours) · `etat:en-prod` (publiée) · `etat:echec` (échec).
- **Échec d'un build ou des tests** : le workflow commente l'issue de l'app avec la raison
  et met `etat:echec`.
- **Validation** (⚠️ arrêtée en attendant Play : le workflow répond seulement que rien n'est publié) :
  un commentaire `/valider` sur l'issue déclenche la promotion en PROD
  (workflow sur l'événement `issue_comment`), **uniquement si son auteur est le propriétaire
  du dépôt** (`studio-outlap`) ; tout autre auteur est ignoré. Le workflow répond aussitôt
  « Validation prise en compte, mise en prod en cours », puis « Publié : <app> X.Y.Z »,
  met `etat:en-prod` et ferme l'issue.
- **Refus** : un commentaire `/refuser <raison>` du propriétaire met l'issue en `etat:echec`
  avec la raison, sans rien publier.

Ce mécanisme et le dialogue de validation dans Claude Code mènent au même workflow de promotion.

### Ce que le propriétaire dit à Claude Code
- « Modifie X dans <app> » → Claude Code travaille sur `develop`, pousse, la version TEST est fabriquée.
- « C'est validé, passe <app> en prod » → Claude Code lance la promotion et confirme quand
  la version PROD est publiée (impossible tant que la promotion vers Play n'existe pas).
- « Reviens à la version précédente de <app> » → Claude Code lance le retour arrière.

## 7. Signature et sécurité

### Signature avec Google Play (Play App Signing)
- **Play App Signing est activé** pour chaque app : Google garde la **clé de distribution**
  et signe ce qu'il envoie aux téléphones. Nous ne signons l'AAB qu'avec la **clé d'envoi**
  (upload key) ; si elle est perdue ou compromise, Google permet de la remplacer.
- **Décision du propriétaire du 11/12/2026** : la clé de distribution est **créée et gardée par
  Google** (personne n'a encore installé d'app Play, on repart de zéro). Conséquence : les
  téléphones qui ont l'APK GitHub 1.0.2 devront la désinstaller avant d'installer la version Play.
- **Clé d'envoi** (upload key) `studio-outlap-upload`, RSA 4096, dédiée à Google Play, distincte
  de la clé `studio-outlap` :
  - créée par le propriétaire avec `scripts/creer-cle-envoi.sh` dans **Google Cloud Shell**,
    jamais dans le dépôt ni dans une session Claude Code ;
  - une seule clé d'envoi pour toutes les apps et les deux fiches (DEV et PROD) ;
  - Google l'enregistre au **premier envoi manuel** de chaque fiche ;
  - secrets `PLAY_UPLOAD_KEYSTORE_BASE64` et `PLAY_UPLOAD_KEYSTORE_PASSWORD`, empreinte publique
    dans la variable `PLAY_UPLOAD_KEY_SHA256` ;
  - copie de sauvegarde (fichier + mot de passe) conservée hors du dépôt par le propriétaire.
- **Ancienne clé `studio-outlap`** : elle a signé les APK GitHub (jusqu'à la 1.0.2) et l'APK
  provisoire du build TEST. **Plus utilisée depuis le 11/12/2026** (plus d'APK). Les secrets
  `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD` et `ANDROID_KEY_ALIAS` ne servent plus :
  le propriétaire peut les supprimer dans GitHub. Garder quand même la copie de sauvegarde hors
  du dépôt. Clé créée le 07/12/2026, RSA 4096, valable jusqu'au 24/04/2054.
- Toute clé : uniquement dans les **secrets GitHub** (keystore en base64 + mot de passe),
  **jamais** dans le code ni dans l'historique git (le dépôt est public), avec une **copie de
  sauvegarde** hors du dépôt chez le propriétaire.
- Secrets GitHub attendus : `PLAY_UPLOAD_KEYSTORE_BASE64`, `PLAY_UPLOAD_KEYSTORE_PASSWORD`
  (clé d'envoi). Aucun ne doit **jamais** être dans un fichier du dépôt. L'accès à Google Play
  ne demande **aucun secret** : Workload Identity Federation, avec deux simples variables
  (`PLAY_WIF_PROVIDER`, `PLAY_SERVICE_ACCOUNT`, voir section 6). Il n'existe pas de clé JSON de
  compte de service et il ne doit jamais en exister.
- Empreinte SHA-256 de l'ancienne clé `studio-outlap` : `91:75:39:EA:FC:E3:D9:84:7F:D9:1D:81:78:5C:91:52:14:2C:39:7E:15:58:D2:57:5C:C9:69:B3:A6:7B:BA:CB`
- Avant chaque push : vérifier qu'aucun secret (clé, mot de passe, token, fichier de compte
  de service) n'est commité. C'est automatique : `scripts/check-secrets.mjs` contrôle tous les
  commits locaux absents de GitHub (tête détachée, toutes branches et tags, fusions comprises), plus ce
  qui n'est pas encore commité : fichiers interdits (binaires et noms spéciaux compris) et
  contenus qui ressemblent à un secret. Renforcé le 11/12/2026 après la revue de sécurité
  automatique (une clé binaire ajoutée de force, ou un secret sur une autre branche, passaient).
  - Un hook Claude Code (`.claude/settings.json`) le lance avant toute commande de Claude Code
    qui contient `git` puis `push` (même enchaînée, avec `cd` ou `git -C <dossier>`) et
    **bloque la commande** si un secret est trouvé, ou si le contrôle est impossible
    (par prudence : écrire alors le dossier en entier, sans variable).
  - Vérifié le 09/12/2026 dans de vraies sessions Claude Code, sur une copie de test :
    push avec secret bloqué, push propre accepté. Historique complet du dépôt analysé
    le même jour : aucun secret trouvé.
  - `npm run secrets` le lance à la main ; il fait aussi partie de `npm run check`.
  - Un push fait hors de Claude Code (depuis un ordinateur) n'est pas contrôlé par ce hook :
    lancer `npm run secrets` avant.

### Dépôt public ou privé
- Le dépôt n'a plus besoin d'être public (les mises à jour passent par Google Play).
  **Le rendre privé est une proposition à faire au propriétaire, jamais une action à faire seul.**
  À vérifier avant : minutes GitHub Actions gratuites limitées en privé, fonctions de sécurité
  GitHub (certaines payantes en privé), badges du README.

### Qualité et revue de code (gratuit)

**Pendant que Claude Code écrit le code**
- Plugin officiel `security-guidance` (marketplace officielle Anthropic) installé au niveau du
  projet (`.claude/settings.json` ; chargement vérifié le 09/12/2026 dans une nouvelle session
  sur le web) : alertes pendant l'écriture du code,
  relecture de sécurité à la fin de chaque tour et à chaque commit. Il lit les règles du projet
  dans `.claude/claude-security-guidance.md`.
- Plugin `claude-code-setup` (marketplace officielle Anthropic) installé au niveau du projet :
  il recommande des automatisations pour Claude Code, en lecture seule.
- egm (Google) : à installer manuellement au début d'une session de conception d'app
  (`claude plugin marketplace add google/elephant-goldfish-model` puis
  `claude plugin install egm@egm`), il ne se charge pas automatiquement sur le web.
  À utiliser pour **concevoir chaque nouvelle app avant de coder** (`/egm:egm-brainstorm` puis
  `/egm:egm-draft`, relecture avec `/egm:egm-review`).
- Fichier `.claude/claude-security-guidance.md` décrivant les risques propres à ce projet :
  dépôt public (aucun secret, jeton, clé ni fichier de compte de service dans le code ni dans
  une app) ; aucune mise à jour hors Google Play, pas de `REQUEST_INSTALL_PACKAGES` ;
  le workflow `issue_comment` ne réagit qu'au propriétaire `studio-outlap` ;
  workflows avec permissions minimales, jamais de code de fork exécuté avec des secrets.
- Avant chaque promotion en PROD : lancer `/security-review` et corriger ce qu'il trouve.

**Outils dans le projet**
- ESLint avec la config officielle Expo (`npx expo lint`, `eslint-config-expo`, format flat).
- Prettier pour le formatage (`eslint-config-prettier` pour éviter les conflits).
- TypeScript en mode `strict`.
- Tests avec `jest-expo` : au minimum sur la logique métier (calculs de points, règles du jeu)
  et sur l'identité de chaque app (identifiant de package des deux variantes).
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

Pour une nouvelle app, il n'y a **rien à refaire** côté Google Cloud : l'accès sans clé est
donné au dépôt entier. La clé d'envoi et le compte de service servent aussi à toutes les apps.

**Ce que fait Claude Code (dans le dépôt)**
1. Demander le nom au propriétaire et lui proposer un nom technique en anglais
   + l'identifiant de package (voir « Règle de nommage » en section 4). Attendre sa réponse.
2. Choisir le type (`game`, `tools`…) et copier `templates/app/` vers `apps/<type>/<nom-app>`.
3. Définir le nom affiché (PROD en français, DEV `<Nom anglais> DEV`) et l'icône.
4. Brancher `packages/core` (thème, « À propos ») — déjà fait dans le modèle.
5. Préparer la fiche Play Store dans `apps/<type>/<nom-app>/play-store/` (`fiche-prod.md`,
   `fiche-dev.md`, icônes 512 px, images de présentation, captures), avec un test comme
   `apps/game/the-five-crowns/test/play-store.test.ts`. Ajouter la page de confidentialité de
   l'app dans `site/studio-outlap.com/worker.js` (le propriétaire la déploie).
6. Ajouter l'app à la liste de la section 10, puis travailler sur une branche et ouvrir une PR
   vers `develop`.

**Ce qui est automatique (une fois la PR fusionnée dans `develop`)**
- « Build TEST » fabrique l'AAB DEV signé avec la clé d'envoi (artefact de 7 jours dans
  l'onglet Actions), la pre-release et la fiche de validation.
- L'envoi de l'AAB sur la piste `internal` de la fiche DEV : **il échoue au tout premier build
  d'une nouvelle app** (Google refuse le 1er envoi par l'API, ou la fiche n'existe pas encore).
  C'est normal : la fiche de validation passe en `etat:echec` ; il marche dès le build suivant,
  une fois faites les étapes 3 et 4 ci-dessous (premier AAB à la main, droits du compte de
  service).
- « Fiches Play Store » remplit la fiche DEV (textes, icône, images, captures) dès que le
  compte de service a ses droits sur cette app (étape 4 ci-dessous ; relancer le dernier
  passage du workflow avec « Re-run all jobs », ou demander à Claude Code).
- La fiche PROD (`fiche-prod.md`) passe par le même workflow : essai à blanc, puis écrite quand
  le propriétaire met `PLAY_FICHES_PROD_ENVOI` à `oui` et a donné au compte de service ses deux
  droits sur l'app PROD (étape 4). Jamais de version PROD par ce chemin.

**Ce que Thomas fait à la main** (Claude Code l'explique étape par étape au moment voulu)
1. **Groupes Google** (admin `studio-outlap.com`) : `<nom-app>@studio-outlap.com` (famille,
   PROD) et `<nom-app>-dev@studio-outlap.com` (lui, DEV).
2. **Play Console** (`dev@studio-outlap.com`) → « Créer une application », deux fois :
   la fiche DEV (`com.studio_outlap.<nomapp>.test`, nom `<Nom anglais> DEV`) et la fiche PROD
   (`com.studio_outlap.<nomapp>`). L'identifiant n'est choisi qu'au premier AAB et ne change
   plus jamais. Play App Signing : clé **gérée par Google**.
3. **Premier AAB DEV, à la main** : onglet Actions → dernier « Build TEST » → télécharger
   l'artefact `<nom-app>-dev-<n>-aab`, le dézipper → Play Console, fiche DEV → Tester →
   Tests internes → Créer une version → déposer le `.aab`. Testeurs du test interne : le
   groupe `<nom-app>-dev@studio-outlap.com`.
4. **Droits du compte de service sur la nouvelle fiche DEV** : Play Console → « Utilisateurs
   et autorisations » → `github-play@studio-outlap-play.iam.gserviceaccount.com` → onglet
   « Autorisations de l'application » → « Ajouter une application » → la fiche DEV →
   seulement : « Afficher les informations sur l'application et télécharger des rapports
   groupés (lecture seule) », « Publier des applications dans les canaux de test », « Gérer la
   présence sur le Play Store ». Rien d'autre, aucun droit de compte.
   **Sur la fiche PROD** (décision du propriétaire du 11/12/2026 : **test autorisé, production
   interdite**) : les mêmes droits que la DEV (lecture, « Publier des applications dans les
   canaux de test », gestion des pistes de test et des testeurs, « Gérer la présence sur le Play
   Store »). **Jamais** « Publier des applications en production » ni aucun droit sur la
   production : le compte de service ne peut ainsi rien mettre en production.
5. **Questionnaires Google** (Play Console, fiche DEV puis PROD → « Contenu de l'application ») :
   politique de confidentialité (lien `https://studio-outlap.com/<nom-app>/confidentialite`),
   accès à l'app (aucune restriction), annonces (aucune), classification du contenu
   (questionnaire), public cible, « Sécurité des données » (aucune donnée collectée ni
   partagée), appli d'actualité (non), et les autres déclarations demandées ; catégorie de
   l'app, coordonnées (e-mail `contact@studio-outlap.com`, site), pays. L'API ne fait rien
   de tout cela.
6. **Déployer la page de confidentialité** : coller `site/studio-outlap.com/worker.js` dans le
   tableau de bord Cloudflare (`site/studio-outlap.com/README.md`).
7. Installer la DEV depuis le Play Store (lien d'invitation du test interne), et tester.

**Test fermé PROD** : premier AAB PROD à la main (artefact `<nom-app>-prod-<n>-aab` d'un
passage « Build TEST » lancé avec `prod_test` = `essai`), puis les suivants par `prod_test` =
`envoi` (section 6). Donner ensuite aux testeurs le lien d'invitation au test (Play Console) à
envoyer à la famille. **La production (piste « Production », demande d'accès à la production)
reste toujours une décision explicite du propriétaire, jamais faite par Claude Code.**

## 9. Installation par la famille et les amis (test fermé Google Play)

1. Le propriétaire ajoute la personne au groupe Google de l'app
   (ex. `the-five-crowns@studio-outlap.com`), avec l'adresse Gmail de son téléphone.
2. La personne ouvre le **lien d'invitation au test** (donné par la Play Console) et accepte.
3. Elle installe l'app depuis le **Play Store**.
4. Ensuite, les mises à jour arrivent par Google Play, comme pour toute app.

## 10. Liste des apps

| App | Dossier | Identifiant de package | Dernière version |
|---|---|---|---|
| Compteur de points Les 5 Rois | `apps/game/the-five-crowns` | `com.studio_outlap.thefivecrowns` | Google Play : **1.0.3** (versionCode 25), test fermé Alpha, envoyée pour examen le 11/12/2026. Avant Google Play : 1.0.2, APK GitHub (1.0.0 et 1.0.1 : ancien identifiant `com.studiooutlap.thefivecrowns`, abandonné) |

## 11. Quand sortir une app dans son propre dépôt

Par défaut, toute nouvelle app va dans ce dépôt. Ne crée jamais un dépôt séparé de toi-même.
**Préviens le propriétaire** et propose de sortir une app dans son propre dépôt seulement si :

- l'app devient un **produit commercial** dont le code doit rester **privé**
  (tant que ce dépôt est public) ;
- **une autre personne** doit travailler sur cette app sans accéder aux autres ;
- l'app utilise une **technologie différente** (iPhone, site web, serveur…) ;
- l'app devient **beaucoup plus grosse** que les autres, avec son propre rythme de versions.

Ranger les apps par type n'est **pas** une raison : les dossiers `apps/<type>/` suffisent.

En cas de séparation : conserver l'historique git, le même identifiant de package et la même clé
de signature (la fiche Google Play, elle, ne change pas : seul le workflow d'envoi déménage).

## 12. Google Play Console

- **Compte** : compte développeur **personnel** ; on se connecte à la Play Console avec
  `dev@studio-outlap.com`. (`contact@studio-outlap.com` reste l'adresse de contact publique des
  fiches.)
- **Règles pour l'app PROD** (décision du propriétaire du 11/12/2026, **test autorisé,
  production interdite**) :
  - **Autorisé sans lui redemander** : envoyer un AAB PROD sur les **pistes de test** (interne,
    test fermé) et gérer les testeurs de ces pistes (groupe `<nom-app>@studio-outlap.com`).
  - **Interdit sans son accord explicite** : toute publication sur la piste **« Production »**
    et toute **demande d'accès à la production**. Le compte de service n'en a pas le droit.
  - Activer l'envoi réel (`PLAY_PROD_TEST_ENVOI` = `oui`) reste son réglage : Claude Code ne
    change jamais cette variable.
- **Fiches créées (11/12/2026)** : « The Five Crowns DEV » (`com.studio_outlap.thefivecrowns.test`,
  test interne seulement, groupe `the-five-crowns-dev@`) et « The Five Crowns »
  (`com.studio_outlap.thefivecrowns`) : fiche Play Store écrite par l'API le 11/12/2026 ;
  premier AAB (1.0.3, versionCode 25) déposé à la main en **test fermé Alpha** (France, groupe
  `the-five-crowns@studio-outlap.com`, commentaires `contact@studio-outlap.com`) et envoyé pour
  examen le 11/12/2026. Piste « Production » : vide, et elle le reste sans l'accord explicite
  du propriétaire.
- **Mise en route de l'envoi automatique (DEV)**, dans l'ordre :
  1. **Clé d'envoi** : dans Google Cloud Shell, lancer `scripts/creer-cle-envoi.sh`, télécharger
     les 4 fichiers produits, les sauvegarder hors du dépôt, puis ajouter dans GitHub les secrets
     `PLAY_UPLOAD_KEYSTORE_BASE64` (contenu de `secret-keystore.txt`),
     `PLAY_UPLOAD_KEYSTORE_PASSWORD` (`secret-mot-de-passe.txt`) et la variable
     `PLAY_UPLOAD_KEY_SHA256` (`empreinte.txt`). Effacer ensuite le dossier dans Cloud Shell.
  2. **Premier AAB** : pousser sur `develop` (ou relancer « Build TEST ») ; dans l'onglet Actions,
     télécharger l'artefact `<nom-app>-dev-<n>-aab`, le dézipper, et l'envoyer **à la main** dans
     la Play Console : fiche DEV → Tester → Tests internes → Créer une version. Google enregistre
     alors la clé d'envoi (Play App Signing, clé gérée par Google).
  3. **Accès sans clé** (Google Cloud, déjà prêt : projet `studio-outlap-play`, compte de service
     `github-play@studio-outlap-play.iam.gserviceaccount.com` sans aucun rôle). **Aucune clé JSON** :
     a. Ouvrir https://shell.cloud.google.com en étant connecté avec `dev@studio-outlap.com`.
     b. Récupérer le script : taper
        `curl -fsSLO https://raw.githubusercontent.com/studio-outlap/apps/develop/scripts/creer-acces-sans-cle.sh`
        puis Entrée. Le fichier n'est sur `develop` qu'une fois la PR #20 fusionnée ; si le dépôt
        devient privé, cette commande ne marche plus : menu ⋮ → « Importer » et choisir le fichier.
     c. Taper `bash creer-acces-sans-cle.sh` puis Entrée. Si Google demande une autorisation,
        cliquer « Autoriser ». Le script active les API nécessaires (dont « Google Play Android
        Developer API »), crée le pool `github-actions` et le fournisseur `studio-outlap-apps`,
        et autorise **seulement** le dépôt `studio-outlap/apps`, branche `develop`, workflows
        `build-test.yml` et `play-listing.yml`. Il peut être relancé sans danger.
     d. À la fin, il affiche **deux valeurs**. Les recopier dans GitHub : dépôt → Settings →
        Secrets and variables → Actions → onglet **« Variables »** (pas « Secrets » : ce ne sont
        pas des secrets) → « New repository variable » :
        `PLAY_WIF_PROVIDER` (la longue valeur `projects/…/providers/studio-outlap-apps`) et
        `PLAY_SERVICE_ACCOUNT` (l'adresse `github-play@…`).
     e. Si un jour un de ces deux workflows est renommé, ou si l'envoi doit partir d'une autre
        branche, il faut modifier puis relancer le script, sinon Google refuse.
  4. **Play Console** (connecté avec `dev@studio-outlap.com`) → « Utilisateurs et
     autorisations » → « Inviter de nouveaux utilisateurs » → adresse
     `github-play@studio-outlap-play.iam.gserviceaccount.com` → onglet « Autorisations de
     l'application » → « Ajouter une application » → **seulement « The Five Crowns DEV »** →
     cocher uniquement : « Afficher les informations sur l'application et télécharger des rapports
     groupés (lecture seule) », « Publier des applications dans les canaux de test » et « Gérer la
     présence sur le Play Store » (ce dernier pour les fiches, voir plus bas). Onglet
     « Autorisations du compte » : **rien**. Inviter. (Un compte de service n'a pas besoin
     d'accepter l'invitation.)
  5. **GitHub** : variable `PLAY_DEV_ENVOI` = `oui` (envoi des AAB DEV) et, quand on veut que les
     fiches DEV soient écrites, `PLAY_FICHES_DEV_ENVOI` = `oui`. Avant cela, l'essai à blanc des
     fiches permet de vérifier que la connexion à Google marche, sans rien écrire.
  6. Pousser sur `develop` : la version arrive dans le test interne. ✅ Fait le 11/12/2026
     (TEST n°20, installée depuis le Play Store) ; les étapes APK de `build-test.yml` sont retirées.
- Avant tout test, Google exige aussi : description, icône, captures, politique de
  confidentialité, « Sécurité des données » (aucune donnée collectée), classification du contenu.
- **Fiches Play Store** (11/12/2026) : textes (fr, en), icône, image de présentation et captures
  de chaque app dans `apps/<type>/<nom-app>/play-store/` (`fiche-prod.md`, `fiche-dev.md`,
  `images/`), envoyés par `play-listing.yml` (ci-dessous) ; à défaut, téléversés à la main
  (mode d'emploi dans son `README.md`).
  La fiche DEV ne diffère de la PROD que par « DEV » dans le nom, une phrase au début des
  descriptions et le bandeau « DEV » de l'icône et de l'image de présentation ; un test le
  vérifie. Images refaites par `scripts/play-store-images.mjs` (The Five Crowns). Les
  descriptions doivent rester vraies : les mettre à jour quand l'app change.
- **Envoi automatique des fiches** (`.github/workflows/play-listing.yml`, script
  `scripts/play-listing.mjs`, décision du propriétaire du 11/12/2026) :
  - API Google Play Developer, `edits.listings` (nom, descriptions courte et complète, par
    langue) et `edits.images` (icône, image de présentation, captures du téléphone). Le script
    lit d'abord la fiche en ligne, n'écrit que ce qui diffère (images comparées par empreinte
    SHA-256), valide, puis **relit la fiche et vérifie** qu'elle est identique au dépôt. Les
    langues absentes du dépôt et la vidéo sont laissées telles quelles.
  - **Essai à blanc** (mode `essai`) : lit et compare, affiche les différences dans le résumé du
    workflow, puis abandonne la modification ouverte : rien n'est écrit.
  - **À chaque push sur `develop`** qui touche un dossier `play-store/` (ou ce workflow, ou ce
    script : toutes les fiches), les **deux fiches** sont traitées. « Re-run all jobs » dans
    l'onglet Actions relance le dernier passage.
    - **DEV** (`fiche-dev.md`, `images/dev/`) : écrite seulement si `PLAY_FICHES_DEV_ENVOI` = `oui`,
      sinon essai à blanc.
    - **PROD** (`fiche-prod.md`, `images/prod/`, décision du propriétaire du 11/12/2026) : écrite
      seulement si `PLAY_FICHES_PROD_ENVOI` = `oui`, sinon essai à blanc. Le script le vérifie
      aussi. Mettre cette variable à `oui` ou la retirer est **la décision du propriétaire** :
      Claude Code ne la change jamais.
  - **À la main** (onglet Actions → Fiches Play Store → Run workflow : variante, mode) : seulement
    une fois le fichier du workflow aussi sur `main` (le copier sur `main` demande l'accord du
    propriétaire). L'envoi PROD à la main exige en plus le propriétaire, `PLAY_FICHES_PROD_ENVOI`
    = `oui` et l'identifiant `com.studio_outlap.<nomapp>` recopié dans « confirmation ».
  - **Fiche seulement, jamais de version** : le script n'accepte que les adresses de l'API qui
    concernent la fiche (modification, textes, images) et refuse toute autre (pistes, AAB, APK) ;
    un test le vérifie. Les versions PROD de test passent par `scripts/play-test-prod.mjs`
    (section 6), jamais par ce script.
  - Une fiche modifiée seule ne fabrique plus de version TEST (`scripts/list-apps.mjs`).
  - Jamais de version, de piste ni de mise en production dans ce workflow.
  - **Droits du compte de service** (Play Console → Utilisateurs et autorisations → le compte de
    service → Autorisations de l'application), **sur l'app DEV seulement** d'abord :
    « Afficher les informations sur l'application et télécharger des rapports groupés (lecture
    seule) », « Publier des applications dans les canaux de test », « Gérer la présence sur le
    Play Store ». Rien d'autre, aucun droit au niveau du compte.
    **Sur l'app PROD** (« The Five Crowns », droits donnés par le propriétaire le 11/12/2026 :
    **test autorisé, production interdite**) : infos en lecture, versions provisoires,
    « Publier des applications dans les canaux de test », gestion des pistes de test et des
    testeurs, « Gérer la présence sur le Play Store ». **Jamais** « Publier des applications en
    production » ni aucun droit sur la production : le compte de service ne doit jamais
    pouvoir mettre une version en production.
  - Google peut refuser l'API sur une app qui n'a encore reçu **aucun AAB** (« Package not
    found » / app introuvable pour ce compte) : l'essai à blanc le montre sans risque. Le
    passage du workflow est alors **rouge**, même si la fiche DEV est bien passée : lire le
    groupe « (prod, …) » du journal pour savoir laquelle a échoué. Le premier AAB PROD
    s'envoie à la main (section 8).
  - **Ce que l'API ne fait pas (reste à la main dans la Play Console)** : créer l'app ; envoyer le
    tout premier AAB ; « Contenu de l'application » : politique de confidentialité, accès à
    l'app, annonces, classification du contenu (questionnaire), public cible, appli d'actualité,
    etc. ; catégorie ; pays et prix ; listes de testeurs ; demande d'accès à la production ;
    « Envoyer les modifications pour examen » quand Google ne le fait pas tout seul.
    **Possible par l'API mais laissé à la main** (rempli une fois, change rarement) :
    « Sécurité des données » (fichier CSV), coordonnées (e-mail, site).
  - Si Google répond qu'il faut valider sans envoyer à l'examen (`changesNotSentForReview`), le
    script le fait et l'indique : le propriétaire clique alors « Envoyer les modifications pour
    examen » dans « Vue d'ensemble de la publication ».
- **État Google Play, toutes les 4 heures** (`play-listing.yml`, `scripts/play-etat.mjs`,
  décision du propriétaire du 11/12/2026) : en **lecture seule**
  (`applications.tracks.releases.list`), en **un seul passage pour toutes les apps**, l'état de
  la piste **alpha** de l'app PROD de chaque app (nom de version, numéros, état : publiée, en examen, refusée…) est écrit dans
  la fiche GitHub (issue) étiquetée **`etat-play`**, « État Google Play (test fermé) » : un
  tableau lisible et un bloc JSON (`<!-- etat-play:json … -->`) pour le cockpit. Le
  déclencheur `schedule` tourne sur `main`, où Google refuse la connexion : le job `relance`
  relance donc ce workflow sur `develop` en mode `etat` (à la main : Run workflow, branche
  `develop`, mode `etat`). Aucune écriture chez Google, jamais la piste Production, aucun droit
  ajouté. Il ne tourne qu'une fois `play-listing.yml` aussi sur `main` (accord du propriétaire).
  GitHub met en pause un `schedule` après 60 jours sans activité sur le dépôt (le réactiver dans
  l'onglet Actions). Passage allégé (moins d'une minute) : pas de job `plan`, Node du runner
  (pas de `setup-node`), seulement 4 fichiers du dépôt récupérés. Coût : 3 jobs par passage
  (`relance`, `etat`, `etat-fiche`), soit environ 3 minutes comptées par passage, 6 passages
  par jour, environ 540 minutes par mois : gratuit en dépôt public, à compter si le dépôt
  devient privé (section 7).
- **Politique de confidentialité** (11/12/2026) : https://studio-outlap.com/the-five-crowns/confidentialite
  (anglais : `/the-five-crowns/privacy`), servie par le Worker Cloudflare `studio-outlap-site`
  dont le code est `site/studio-outlap.com/worker.js`. Le propriétaire le déploie en le collant
  dans le tableau de bord Cloudflare (`site/studio-outlap.com/README.md`). Le texte doit rester
  vrai : si une app se met à collecter ou envoyer quoi que ce soit, mettre à jour la page **et**
  la « Sécurité des données » de la Play Console avant la publication.
- **Publication publique** (plus tard, si voulu) : au moins **12 testeurs** inscrits au test fermé
  sans interruption pendant **14 jours**, puis demande d'accès à la production.
- **Rappel** : identifiant de package `com.studio_outlap.<nomapp>` (TEST : `….test`),
  **définitif une fois publié** sur Google Play, même en test.
- La PROD (« The Five Crowns ») suit le même modèle que la DEV, en **test fermé** (groupe PROD,
  section 6) ; la **production** reste **uniquement avec l'accord explicite du propriétaire**.
- Références :
  - https://support.google.com/googleplay/android-developer/answer/14151465?hl=fr (exigences de test, comptes personnels)
  - https://support.google.com/googleplay/android-developer/answer/9888379?hl=fr (mise à jour hors Play interdite)
  - https://support.google.com/googleplay/android-developer/answer/12085295?hl=fr (`REQUEST_INSTALL_PACKAGES`)
  - https://developers.google.com/android-publisher/getting_started?hl=fr (API Google Play, compte de service)
  - https://github.com/r0adkll/upload-google-play (action d'envoi, v1.1.5)
  - https://developers.google.com/android-publisher/api-ref/rest/v3/edits.listings (fiches)
  - https://developers.google.com/android-publisher/api-ref/rest/v3/edits.images (images)
