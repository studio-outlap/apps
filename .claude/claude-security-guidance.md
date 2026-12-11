# Risques de sécurité propres à ce projet

À lire avant d'écrire ou de modifier du code dans ce dépôt.

Depuis le 09/12/2026, toutes les apps sont distribuées **uniquement par Google Play**
(tests fermés). Plus aucun APK n'est publié sur GitHub.

## 1. Le dépôt est public (pour l'instant)

- **Aucun secret dans le code** : ni jeton GitHub, ni mot de passe, ni clé de signature,
  ni clé d'API, ni **fichier de compte de service Google** (`*.json` de clé Google Cloud).
  Tout ce qui est commité est lisible par n'importe qui, et le reste même après suppression
  (l'historique git garde tout).
- **Aucun secret dans une app non plus.** Une app installée se décompile en quelques secondes :
  ce qui est embarqué dedans est public. En particulier, aucune app ne doit pouvoir
  déclencher une publication, écrire sur le dépôt ou parler à l'API Google Play.
- La clé d'envoi Google Play (`studio-outlap-upload`) vit uniquement dans les secrets GitHub
  `PLAY_UPLOAD_KEYSTORE_BASE64` et `PLAY_UPLOAD_KEYSTORE_PASSWORD` et dans la sauvegarde
  personnelle du propriétaire. Elle est créée par le propriétaire dans Google Cloud Shell
  (`scripts/creer-cle-envoi.sh`), **jamais** dans une session Claude Code ni dans le dépôt.
  La clé de distribution est créée et gardée par Google (Play App Signing).
- L'ancienne clé `studio-outlap` (secrets `ANDROID_KEYSTORE_*`) n'est plus utilisée depuis le
  11/12/2026 (plus aucun APK, même provisoire) : aucun workflow ne doit la relire.
- L'accès à Google Play se fait **sans aucune clé** (Workload Identity Federation, décision du
  propriétaire du 11/12/2026) : le job d'envoi reçoit de GitHub une attestation OIDC que Google
  échange contre un accès temporaire au compte de service `github-play@…`. Il n'existe **pas** de
  clé JSON de compte de service et il ne faut jamais en créer, en demander une ni proposer de
  lever la règle d'organisation qui les bloque. Le jeton temporaire n'est jamais affiché dans
  un log ni écrit dans un fichier du dépôt (`gha-creds-*.json` est dans `.gitignore`).
- La condition du fournisseur d'identité Google (`scripts/creer-acces-sans-cle.sh`) reste
  stricte : dépôt `studio-outlap/apps` (nom et numéros), `ref == refs/heads/develop`,
  `ref_type == branch`, et seulement les workflows `build-test.yml` et `play-listing.yml`
  de `develop`. Jamais de joker (`*`), jamais `pull_request`, jamais une autre branche.
- `.gitignore` bloque déjà `*.jks`, `*.keystore`, `*.p12`, `.env*`, `*.base64`.
  Ne jamais contourner cette règle, même « temporairement ». Ne jamais commiter un fichier
  `*.json` contenant `"private_key"` ou `"type": "service_account"`.
- **À proposer au propriétaire (ne pas le faire sans son accord)** : le dépôt peut devenir
  **privé**, puisqu'il n'a plus besoin d'être public pour les mises à jour. Points à vérifier
  avant : badges du README, minutes GitHub Actions gratuites (limitées en privé), fonctions
  de sécurité GitHub (certaines sont payantes en privé).

## 2. Mises à jour : uniquement par Google Play

- Une app distribuée par Google Play ne doit **jamais** se mettre à jour elle-même
  (règle « Device and Network Abuse » de Google Play) : pas de téléchargement d'APK,
  pas d'installation de paquet, pas de code téléchargé et exécuté.
- La permission `REQUEST_INSTALL_PACKAGES` est **interdite** dans nos apps (Google la réserve
  aux apps dont le rôle principal est d'installer d'autres apps).
- L'ancien module de mise à jour par GitHub a été retiré le 09/12/2026, et la permission est
  bloquée (`blockedPermissions` dans `app.config.ts`, vérifié par un test). Ne jamais le
  réintroduire.

## 3. Les workflows GitHub Actions

- `permissions:` minimales dans chaque workflow, au plus près de ce dont il a besoin.
- Le workflow déclenché par `issue_comment` (`/valider`, `/refuser`) ne doit agir que si
  `github.event.comment.user.login == 'studio-outlap'`. N'importe qui peut commenter une
  issue d'un dépôt public : sans ce contrôle, n'importe qui pourrait agir sur une publication.
- Ne jamais exécuter du code venant d'un fork avec accès aux secrets
  (pas de `pull_request_target` combiné à un checkout de la branche du fork).
- Les entrées non maîtrisées (titre d'issue, corps d'un commentaire, nom de branche)
  ne doivent jamais être insérées telles quelles dans une commande shell.
- Actions épinglées par SHA complet (avec la version en commentaire), en particulier
  `r0adkll/upload-google-play` et `google-github-actions/auth`, qui touchent à l'accès Google.
- `id-token: write` seulement dans les jobs qui parlent à Google (`play` et `prod-test` de
  `build-test.yml`, `fiches` et `etat` de `play-listing.yml`), jamais au niveau du workflow ni dans un job qui exécute
  des commandes venues d'ailleurs (un test le vérifie).
- L'envoi vers Google Play depuis `develop` seulement (jamais sur un événement déclenchable par
  un tiers : `pull_request`, `issue_comment` d'un autre auteur…). DEV : sur un push, piste
  `internal` de la fiche `….test`. PROD : à la main seulement, pistes `internal` ou `alpha`
  (test fermé), jamais la production (voir plus bas). L'identifiant du paquet est vérifié
  avant l'envoi. Le compte de service n'a dans la Play Console que des droits de lecture, de
  test (pistes de test, testeurs) et de fiche, aucun droit sur la production,
  et aucun rôle Google Cloud (seul le pool GitHub a `roles/iam.workloadIdentityUser` sur lui).
- Fiches Play Store (`play-listing.yml`, `scripts/play-listing.mjs`) : seulement depuis
  `develop`. DEV et PROD sur push, chacune écrite seulement si sa variable vaut `oui`
  (`PLAY_FICHES_DEV_ENVOI`, `PLAY_FICHES_PROD_ENVOI`, réglées par le propriétaire seul) ; à la
  main, l'envoi PROD exige le propriétaire (`github.repository_owner`), la variable et
  l'identifiant PROD recopié en confirmation. Le script refuse toute adresse de l'API hors de
  la fiche (pistes, AAB, APK). Sur l'app PROD, le compte de service n'a aucun droit sur la
  production (test autorisé, production interdite, 11/12/2026). Les entrées
  du lancement manuel passent par `env:` et le nom d'app est validé (`^[a-z0-9-]+$`). Le
  workflow n'a que `contents: read` (plus `id-token: write` dans le seul job `fiches`), ne
  touche qu'aux fiches (jamais aux versions ni aux pistes), et n'affiche jamais le jeton. L'adresse de test
  `PLAY_API_TEST` n'accepte que `http://127.0.0.1:<port>` (faux serveur des tests).
- Test fermé PROD (`build-test.yml`, jobs `prod-construire` et `prod-test`,
  `scripts/play-test-prod.mjs`) : seulement lancé à la main depuis `develop`, jamais sur un push.
  Identifiant PROD exact (`^com\.studio_outlap\.[a-z0-9]+$`), groupe en `@studio-outlap.com`,
  envoi réel seulement si `PLAY_PROD_TEST_ENVOI` = `oui`. **Jamais la production** : toute
  piste, adresse ou contenu contenant « production » est refusé, et le script n'accepte que les
  adresses des pistes de test, des testeurs et du téléversement d'AAB. Les entrées du lancement
  manuel passent par `env:` et sont validées.
- Aucun APK ou AAB joint à une release GitHub : les releases ne sont qu'un journal des versions.

## 4. Les données des utilisateurs

- Tout reste sur le téléphone (AsyncStorage). Aucune donnée de jeu n'est envoyée nulle part.
- Les variantes TEST et PROD sont deux applications Android distinctes : leurs données sont
  séparées par le système. Ne jamais tenter de les faire communiquer.
- Pas de télémétrie, pas d'analytique, pas de publicité (à déclarer ainsi dans la section
  « Sécurité des données » de la Play Console).

## 5. Permissions Android

- N'ajouter une permission que si elle est réellement nécessaire, et l'expliquer en commentaire.
  Google Play demande de justifier les permissions sensibles.
- `REQUEST_INSTALL_PACKAGES` : interdite (voir section 2).
