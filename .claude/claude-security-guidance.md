# Risques de sécurité propres à ce projet

À lire avant d'écrire ou de modifier du code dans ce dépôt.

## 1. Le dépôt et les APK sont publics

- **Aucun secret dans le code** : ni jeton GitHub, ni mot de passe, ni clé de signature,
  ni clé d'API. Tout ce qui est commité est lisible par n'importe qui, et le rester
  même après suppression (l'historique git garde tout).
- **Aucun secret dans une app non plus.** Un APK se décompile en quelques secondes :
  ce qui est embarqué dedans est public. En particulier, aucune app ne doit pouvoir
  déclencher une publication ou écrire sur le dépôt.
- La clé de signature vit uniquement dans les secrets GitHub
  (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`)
  et dans la sauvegarde personnelle du propriétaire.
- `.gitignore` bloque déjà `*.jks`, `*.keystore`, `*.p12`, `.env*`, `*.base64`.
  Ne jamais contourner cette règle, même « temporairement ».

## 2. La mise à jour intégrée télécharge et installe du code

C'est le point le plus sensible de tout le projet : l'app télécharge un APK et
demande à Android de l'installer.

- L'adresse interrogée est **toujours** `https://api.github.com/repos/studio-outlap/apps/releases`,
  en HTTPS, jamais une adresse venant d'une configuration modifiable à distance.
- L'APK téléchargé doit provenir d'une release de ce dépôt. Ne jamais suivre une
  URL arbitraire fournie par une réponse réseau sans vérifier son origine.
- La variante PROD ne regarde que les releases `<app>-v*`, la variante TEST que les
  pre-releases `<app>-test-*`. Ne jamais mélanger les deux.
- La signature protège le reste : Android refusera un APK signé avec une autre clé.
  C'est pour cela que la clé ne doit jamais fuiter.
- En cas d'erreur réseau, de réponse inattendue ou d'absence d'APK : abandonner en
  silence. Une mise à jour ne doit jamais empêcher d'utiliser l'app.

## 3. Les workflows GitHub Actions

- `permissions:` minimales dans chaque workflow, au plus près de ce dont il a besoin.
- Le workflow déclenché par `issue_comment` (`/valider`, `/refuser`) ne doit agir que si
  `github.event.comment.user.login == 'studio-outlap'`. N'importe qui peut commenter une
  issue d'un dépôt public : sans ce contrôle, n'importe qui publierait pour la famille.
- Ne jamais exécuter du code venant d'un fork avec accès aux secrets
  (pas de `pull_request_target` combiné à un checkout de la branche du fork).
- Les entrées non maîtrisées (titre d'issue, corps d'un commentaire, nom de branche)
  ne doivent jamais être insérées telles quelles dans une commande shell.
- Actions épinglées sur une version précise.

## 4. Les données des utilisateurs

- Tout reste sur le téléphone (AsyncStorage). Aucune donnée de jeu n'est envoyée nulle part.
- Les variantes TEST et PROD sont deux applications Android distinctes : leurs données sont
  séparées par le système. Ne jamais tenter de les faire communiquer.
- Pas de télémétrie, pas d'analytique, pas de publicité.

## 5. Permissions Android

- N'ajouter une permission que si elle est réellement nécessaire, et l'expliquer en commentaire.
- `REQUEST_INSTALL_PACKAGES` est nécessaire à la mise à jour intégrée. C'est une permission
  sensible : elle ne doit servir qu'à installer un APK téléchargé depuis les releases du dépôt.
