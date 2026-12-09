# Les 5 Rois — reconstruction et base commune des compteurs de points

*   **Auteur :** Claude (pour Studio Outlap)
*   **Statut :** Validé, version 4. Décisions du propriétaire du 09/12/2026 : D1 A,
    D2 A, D3 A, D4 A, D5 A, D6 B, D7 A, D8 A (toutes les recommandations). Les remarques des relecteurs sont dans
    [`reviews/the-five-crowns/`](reviews/the-five-crowns/).
*   **Date :** 2026-12-09
*   **Référence :** Les 5 Rois **TEST n°13** (commit `9a105ff`), testée sur téléphone
    par le propriétaire le 09/12/2026. La liste
    [`FONCTIONNALITES.md`](../../apps/game/the-five-crowns/FONCTIONNALITES.md) décrit
    tout ce que fait cette version ; elle a été écrite à partir de la « v71 », l'ancienne
    version HTML du compteur dont l'app est la traduction.

**Vocabulaire.**

*   **Étapes du projet** (demande du propriétaire du 09/12/2026) : 1 installer egm ;
    2 ce document ; 3 reconstruire l'app ; **4 préparer Google Play** (dont le retrait de
    la mise à jour par GitHub) ; 5 reporter le tout dans le modèle d'app et `CLAUDE.md`.
*   **egm** : outil de Google utilisé pour écrire puis faire relire ce document par des
    relecteurs indépendants.
*   **Parcours** : un scénario d'utilisation complet qui doit marcher de bout en bout.
*   **Tranche** : un morceau de la reconstruction, enregistré en un commit.
*   Les chemins `src/…` sont ceux de l'app, `apps/game/the-five-crowns/src/…`.
*   Les manches sont numérotées de 1 à 11 dans ce document, comme à l'écran.

--------------------------------------------------------------------------------

## Vue d'ensemble

Les 5 Rois est un compteur de points pour le jeu de cartes « Five Crowns » (11 manches,
un atout qui change à chaque manche, le plus petit total gagne). L'app marche, mais son
code n'a pas été pensé pour servir de modèle : boutons, panneaux, navigation,
enregistrement et traductions sont tous dans l'app.

Ce document décrit la **reconstruction complète** de l'app, avec :

1.  exactement les **mêmes règles du jeu**, les **mêmes écrans** et les **mêmes données
    enregistrées** que la TEST n°13 ;
2.  un **socle visuel commun** dans `packages/core` (thème, composants, réglages,
    navigation, enregistrement, traductions), que toutes les prochaines apps réutiliseront ;
3.  une séparation nette, **dans l'app**, entre ce qui est propre au jeu des 5 Rois et ce
    qui servira à tous les compteurs de points ;
4.  un **modèle d'app** (`templates/app/`) rempli, qui prouve que le socle suffit pour
    démarrer une nouvelle app ;
5.  une **protection contre la perte des données**, qui manque aujourd'hui (voir D5).

## Le problème

*   **Le prochain compteur ne pourrait réutiliser presque rien.** `packages/core` ne
    fournit aujourd'hui que l'écran « À propos », le bandeau TEST, la mise à jour par
    GitHub et deux fonctions d'enregistrement que l'app n'utilise pas. Le reste (boutons,
    panneaux, fiche joueur avec photo, réglages… : `src/ui/` et `src/screens/`,
    ≈ 5 000 lignes, dont environ 3 000 ne sont pas propres au jeu) serait à recopier, et
    une correction faite dans une copie ne passerait pas d'elle-même dans l'autre.
*   **Le code porte les traces de sa traduction depuis le HTML** : noms hérités (`pal`,
    `tr`, `ui.sel`, `histN`), « À propos » en français seulement alors que l'app parle
    8 langues, deux thèmes (`packages/core/src/theme.ts`, qui ne sert qu'à donner un
    type à « À propos » et aux bandeaux, et `src/ui/theme.ts`, le vrai thème de l'app).
*   **Gros fichiers** : `src/screens/Game.tsx` (842 lignes), `src/ui/kit.tsx` (743),
    `src/screens/panels.tsx` (611), qui mélangent plusieurs écrans ou composants.
*   **Le modèle `templates/app/` est vide.**
*   **Risque de perte de données (trouvé pendant la revue).** Si la lecture des données
    échoue au démarrage (données abîmées, ou trop grosses pour être lues d'un bloc),
    l'app démarre vide, et la première action réécrit ce vide par-dessus les vraies
    données (`loadState()` dans `src/state/AppState.tsx`). Or l'objet enregistré grossit
    vite : chaque partie garde une copie de la photo de ses joueurs (environ 10 Ko par photo, estimation à confirmer par le test de taille).
    Sur Android, AsyncStorage refuse de lire une valeur de plus d'environ 2 Mo et limite
    l'ensemble à 6 Mo (la limite de 2 Mo vient de la fenêtre de lecture d'Android,
    `CursorWindow` ; les 6 Mo, de `async-storage/android/config.gradle`). Avec
    4 joueurs ayant une photo, 2 Mo correspondent à environ **50 parties**.

## Objectifs

*   **G1 — Même comportement :** chaque ligne de `FONCTIONNALITES.md` existe dans la
    nouvelle app et se comporte comme dans la TEST n°13, y compris « pas de message après
    l'enregistrement d'une manche » et le bouton retour qui ramène toujours au même écran
    parent. Vérifié par la liste de parité (voir « Vérifier le même comportement »).
*   **G2 — Mêmes données :** même clé d'enregistrement (`the-five-crowns.state.v1`) et
    même format, champ par champ. Le code qui lit et écrit les données est identique dans
    la 1.0.2 et la TEST n°13 (`git diff e16dba1 9a105ff` vide sur `src/logic/` et
    `src/state/`) : un seul fichier de données de référence couvre les deux versions. Sera
    vérifié par un test qui relit ce fichier puis le réécrit sans aucune différence.
    Exception possible : décision D6 (photos).
*   **G3 — Socle prouvé par le modèle :** `templates/app/` contient une app minimale
    (variantes TEST/PROD, un écran d'accueil) qui démarre avec thème clair / sombre /
    système, textes communs en 8 langues, taille du texte, « À propos », bandeau TEST,
    bouton retour Android et enregistrement automatique, **sans recopier aucun
    composant** ; il est vérifié par `npm run check` comme les apps. Le dossier de Les
    5 Rois ne contient plus aucun composant générique (bouton, carte, panneau, champ…).
*   **G4 — Qualité :** `npm run check` passe ; les 7 fichiers de tests actuels
    (`rules`, `sheet`, `game`, `actions`, `persist`, `i18n`, `app-config`) sont portés
    **sans changer les résultats attendus** ; un test de parcours vérifie « créer des
    joueurs → lancer une partie → saisir une manche → voir le classement ».
*   **G5 — Build TEST inchangé :** `build-test.yml` n'est pas modifié ; il fabrique la
    variante TEST avec la même commande, signée de la même façon, et l'APK pèse à ±5 %
    près celui de la TEST n°13 (36 Mo, poids noté dans `app.config.ts`).
*   **G6 — Chaque tranche laisse une app qui marche :** après chaque tranche, l'app
    démarre (vérifié par une capture de l'accueil et d'une partie dans la version web
    d'aperçu) et `npm run check` passe. Ce contrôle ne couvre que la version web : ce
    qui dépend du téléphone (photo, vibration, écran allumé) n'est vérifié que sur la
    TEST suivante.

## Hors objectifs

*   **Nouvelles fonctionnalités** : aucune, en dehors de la protection D5. Pas de
    nouvel écran, pas de nouvelle règle, pas de changement de texte (8 langues reprises
    telles quelles ; seul « À propos » reçoit ses traductions, voir
    « Traductions » dans « Socle visuel commun »).
*   **Changement d'apparence** : couleurs, polices, formes et tailles restent celles de la
    TEST n°13.
*   **Google Play (étape 4)** : AAB, envoi vers Play. Le retrait de la mise à jour par
    GitHub et de `REQUEST_INSTALL_PACKAGES` est prévu à l'étape 4, **sauf si tu choisis
    de l'avancer** (décision D8).
*   **Module partagé `packages/scoring`** : pas maintenant (D1).
*   **Rendre configurable pour un deuxième compteur** (plus haut total gagnant, équipes,
    distributeur fixe…) : rien n'est paramétré tant qu'un deuxième compteur n'en a pas
    besoin.
*   **iPhone, web** : Android uniquement ; la version web d'aperçu (lancée avec
    `STUDIO_PREVIEW_WEB=1`) ne sert qu'aux captures de vérification.

## Décisions du propriétaire

Pour chaque point : ce que tu verrais, puis la recommandation. Tu choisis.

*   **D1 — Où ranger ce qui servira à tous les compteurs** (joueurs, groupes, parties,
    classement, statistiques, fiche joueur, écrans Joueurs / Groupe / Historique /
    Nouvelle partie, célébration) ? Rien ne change à l'écran ; c'est une question de
    rangement du code.
    *   **Option A — Dans l'app, dans un dossier `src/scoring/` fermé comme une boîte**
        (une seule porte d'entrée, interdiction automatique d'aller chercher du code
        ailleurs dans l'app). Le jour du deuxième compteur, la boîte est déplacée dans
        `packages/scoring` et c'est ce compteur qui dira ce qu'il faut rendre réglable.
        Respecte la règle de `CLAUDE.md` (« partagé seulement quand deux apps en ont
        besoin »).
    *   **Option B — Dans `packages/scoring` dès maintenant.** Le deuxième compteur s'en
        sert directement, mais il faut deviner aujourd'hui ce qu'il voudra, et changer la
        règle de `CLAUDE.md`. Ne convient pas si le deuxième compteur fonctionne très
        différemment (équipes, score qui monte).
    *   **Recommandation : A.**
*   **D2 — Passage d'un écran à l'autre.**
    *   **Option A — Comme aujourd'hui :** l'écran change d'un coup, sans glissement ; le
        retour ramène toujours au même écran. Le code actuel (87 lignes) est déplacé dans
        le socle commun ; rien à ajouter à l'app.
    *   **Option B — Écrans qui glissent**, comme dans la plupart des apps Android.
        Ajoute une bibliothèque de navigation (3 paquets, un peu plus de poids, à suivre à
        chaque mise à jour d'Expo).
    *   **Recommandation : A** (même comportement que la TEST n°13, ce que demande la
        reconstruction).
*   **D3 — Style commun de la collection.**
    *   **Option A — Le style des 5 Rois devient le style par défaut de toutes les
        apps** (polices Fredoka et DM Sans, fonds gris-bleu) ; chaque app choisit sa
        couleur principale et ses couleurs propres. Une app pourra changer de polices le
        jour où elle le demande.
    *   **Option B — Chaque app choisit aussi ses polices dès maintenant.** Plus libre,
        mais chaque nouvelle app demande un choix de plus et le socle charge les polices
        de façon conditionnelle.
    *   **Recommandation : A.**
*   **D4 — Outil de test des écrans.**
    *   **Option A — Ajouter `@testing-library/react-native`** (utilisé seulement pendant
        les tests, absent de l'APK) pour le test de parcours de G4. Sa compatibilité avec
        React 19.3, React Native 0.88 et jest-expo 58 est vérifiée à l'installation ; si
        elle échoue, on passe à l'option B.
    *   **Option B — Pas d'outil :** seule la logique est testée automatiquement ; les
        écrans sont vérifiés par captures et sur téléphone.
    *   **Recommandation : A.**
*   **D5 — Protection contre la perte des données (nouveau).** Ce que tu verrais : rien,
    sauf si la lecture des données échoue un jour.
    *   **Option A — Protéger :** si la lecture échoue (lecture impossible ou contenu
        illisible), l'app démarre vide et affiche en haut de chaque écran un bandeau
        permanent : « Tes données n'ont pas pu être lues. Rien n'a été effacé. Ce que
        tu fais maintenant ne sera pas enregistré. » (8 langues). Elle **n'écrit plus
        rien** jusqu'au prochain démarrage. Les données restent intactes sur le
        téléphone ; si elles sont trop grosses, un correctif peut les récupérer.
        Pourquoi dans la reconstruction et pas à part (comme D6) : le code
        d'enregistrement est réécrit de toute façon, et la protection ne change pas
        les données.
    *   **Option B — Garder le comportement actuel** (démarrage vide, données écrasées à la
        première action). Risque accepté.
    *   **Recommandation : A.** C'est le seul changement de comportement, et il ne se voit
        qu'en cas de panne.
*   **D6 — Photos copiées dans chaque partie (nouveau).** Ce que tu verrais : rien
    aujourd'hui ; sans correction, l'app ne s'ouvrirait plus normalement après environ
    50 parties avec 4 joueurs en photo (≈ 25 parties à 8 joueurs).
    La correction : une partie ne garde plus la photo d'un joueur, sauf si ce joueur a
    été supprimé de la liste ; sinon elle affiche la photo de la liste (déjà recopiée
    aujourd'hui dans toutes ses parties à chaque modification, donc rien ne change à
    l'écran). Les anciennes données restent lisibles et sont allégées à la première
    écriture. Seul effet d'un retour arrière : une ancienne app relisant des données
    allégées afficherait l'initiale au lieu de la photo dans les parties passées.
    *   **Option A — Dans cette reconstruction** (dernière tranche, annulable seule).
    *   **Option B — Juste après, dans un changement séparé**, avant la première version
        Google Play. La reconstruction reste strictement « mêmes données ».
    *   **Recommandation : B** (la reconstruction reste simple à vérifier ; la limite est
        corrigée avant que la famille reçoive quoi que ce soit de nouveau).
*   **D7 — Ordre d'arrivée chez la famille.** La mise en prod par GitHub est arrêtée :
    la famille ne recevra la reconstruction que par Google Play, dans la même version que
    le retrait de la mise à jour par GitHub (étape 4).
    *   **Option A — Accepter cet ordre**, en compensant par une période de TEST plus
        longue sur ton téléphone avant la première version Play.
    *   **Option B — Faire la première version Play avec l'ancien code**, puis la
        reconstruction dans une version Play suivante. Un seul changement à la fois pour
        la famille, mais l'étape 4 (retrait de la mise à jour) doit alors être faite deux
        fois : sur l'ancien code puis sur le nouveau (sauf si D8 = A : il est alors
        fait une seule fois, maintenant).
    *   **Recommandation : A.**
*   **D8 — Retirer la mise à jour par GitHub maintenant (nouveau).** Le 09/12/2026 tu as
    décidé de garder ce module jusqu'à la première version Play, « pour qu'aucun
    téléphone ne reste coincé ». Depuis, il ne peut plus rien livrer : les TEST n'ont
    plus d'APK jointe et la mise en prod par GitHub est arrêtée. Les téléphones de la
    famille gardent la 1.0.2 (et son module) quoi qu'on fasse ici : seule la prochaine
    version, qui arrivera par Google Play, est concernée. Ce que tu verrais : sur ta
    TEST, plus de bandeau « Nouvelle version disponible » (il ne pouvait plus
    apparaître).
    *   **Option A — Le retirer maintenant, avant la reconstruction** (un commit à part) :
        `update.ts`, `UpdateBanner.tsx`, l'ancien type de thème de core, son test, la
        permission `REQUEST_INSTALL_PACKAGES` et les modules `expo-file-system` et
        `expo-intent-launcher`. La reconstruction n'a plus à garder l'ancien thème, et le
        modèle d'app ne risque pas d'en hériter (règle `CLAUDE.md` §5 « ne pas les
        étendre »).
    *   **Option B — Garder ta décision du 09/12** : le module reste jusqu'à l'étape 4 ;
        la reconstruction garde une fonction de passage du nouveau thème à l'ancien, et
        « À propos » reçoit une option pour ne pas l'afficher dans le modèle d'app.
    *   **Recommandation : A.** Changer une décision que tu as prise, c'est à toi de le
        dire ; `CLAUDE.md` §5 sera mis à jour en conséquence.

## Parcours principaux

### Parcours 1 : mise à jour sans perte de données

*   **Étant donné** un téléphone avec Les 5 Rois TEST n°13 : 5 joueurs dont un avec
    photo, 2 groupes, 3 parties terminées, une partie en cours à la manche 6, thème
    sombre, langue allemande, texte « Grande ».
*   **Quand** la TEST suivante (même identifiant `….test`) est installée par-dessus, puis
    ouverte. (Pour la PROD 1.0.2 de la famille, la même chose arrivera par Google Play ;
    le format étant identique, le test de G2 couvre ce cas.)
*   **Alors** l'accueil montre la partie en cours (manche 6 sur 11, même meneur, même
    atout), « Parties terminées 3 », « Liste des joueurs 5 » ; thème sombre, allemand et
    grande taille sont actifs ; la photo s'affiche ; les statistiques d'un groupe sont
    identiques à celles d'avant.

### Parcours 2 : une partie complète

*   **Étant donné** une app vide.
*   **Quand** l'utilisateur ajoute 3 joueurs depuis « Nouvelle partie », change l'ordre
    avec ↑, lance la partie, saisit 11 manches (une en touchant les cartes 5, 5, Roi et
    joker, une en tapant « 37 », une avec un score impossible), corrige la manche 4
    depuis la saisie de la manche 5, puis enregistre la 11e manche.
*   **Alors** une manche n'est acceptée que si tous les scores sont saisis et qu'au moins
    un joueur est à 0 ; le score impossible est refusé avec « le plus proche » ; la
    célébration s'affiche ; la partie apparaît dans « Parties terminées » avec le bon
    gagnant et le bon score ; « Revanche » crée une partie avec les mêmes joueurs et le
    même titre.

### Parcours 3 : joueurs et groupes

*   **Étant donné** 4 joueurs et 2 parties terminées jouées par les 4.
*   **Quand** l'utilisateur crée un groupe de ces 4 joueurs, ouvre sa fiche, change la
    photo et la couleur d'un joueur (couleur libre), puis supprime un autre joueur
    (confirmation en 2 temps).
*   **Alors** la fiche groupe montre les statistiques par joueur ; le nouveau nom, la
    photo et la couleur apparaissent aussi dans les parties passées ; la couleur libre
    apparaît dans « Couleurs récentes » ; le joueur supprimé disparaît de la liste et du
    groupe, et le groupe, réduit à 3 joueurs, reste.

### Parcours 4 : une nouvelle app part du modèle

*   **Étant donné** `templates/app/` copié vers `apps/<type>/<nom-app>`.
*   **Quand** le développeur change le nom, l'identifiant, la couleur principale et le
    texte de l'écran d'accueil.
*   **Alors** l'app démarre avec tout ce que liste G3, sans recopier de composant, et
    `npm run check` la vérifie sans qu'on ait à modifier un script.

## Plan technique (architecture)

### Trois couches

```text
┌────────────────────────────────────────────────────────────────────┐
│ src/ (hors scoring/) — propre au jeu des 5 Rois                      │
│   règles, saisie par cartes, écran de partie, accueil, Règles et     │
│   cartes, couronne, symboles et couleurs de cartes, textes du jeu,   │
│   liste des écrans, enregistrement (clé), racine de l'app            │
└──────────────▲─────────────────────────────────────────────────────┘
               │ importe uniquement src/scoring/index.ts
┌──────────────┴─────────────────────────────────────────────────────┐
│ src/scoring/ — commun aux compteurs (D1)                             │
│   données (joueurs, groupes, parties), totaux, classement, stats,    │
│   lecture prudente, avatar, fiche joueur, groupe, Joueurs, Groupe,   │
│   Historique, Nouvelle partie, célébration, ses propres textes       │
└──────────────▲─────────────────────────────────────────────────────┘
               │ importe
┌──────────────┴─────────────────────────────────────────────────────┐
│ packages/core — commun à TOUTES les apps, sans logique métier        │
│   thème, composants, navigation, enregistrement, traductions,        │
│   réglages communs, À propos, bandeau TEST, vibration, écran allumé  │
└────────────────────────────────────────────────────────────────────┘
```

**Règle d'imports**, vérifiée par la règle ESLint `import/no-restricted-paths` (fournie
avec la configuration Expo) et lancée par `npm run lint` et `npm run check` :

*   `packages/core` n'importe rien d'une app ;
*   `src/scoring/**` n'importe rien de `src/` en dehors de `src/scoring/`, sauf
    `src/game/scoring-config.ts` ;
*   le reste de `src/` n'importe de `src/scoring/` que `src/scoring/index.ts`.

Un test vérifie que la règle se déclenche bien (voir 3.4).

**Ce que `src/scoring/` reçoit du jeu.** Un seul fichier de l'app est autorisé dans
`scoring/` : `src/game/scoring-config.ts` (la règle d'imports fait cette exception). Il
contient, et rien d'autre :

| Contenu | Utilisé par | Pour Les 5 Rois |
|---|---|---|
| `ROUNDS` (nombre de manches) | partie terminée, stats, Historique (« arrêtée manche n ») | 11 |
| `MAXP` (seuil de l'avertissement « plus de joueurs que la règle officielle ») | Nouvelle partie, panneau groupe | 7 |
| `Crown` (dessin de la couronne) | Historique, célébration, classement | couronne aux 5 couleurs |
| `badge(joueur)` (petit symbole sur l'avatar) | Avatar | symbole de sa couleur de carte |
| `COLOR_TOKENS`, `defaultColor(i)` (couleurs proposées) | fiche joueur, ajout rapide | 5 couleurs de cartes + 5 couleurs |
| `TOKEN_COLORS` (jeton enregistré → couleur claire et sombre) | `resolveColor` de `scoring/` | jetons `'--s-heart'`… |
| `RAIN` (symboles et couleurs de la pluie) | célébration | ♠ ♣ ♦ ♥ ★ |
| `ROUTES` (noms des écrans : accueil, partie, Nouvelle partie, Joueurs, Groupe, Historique) | tous les écrans de `scoring/` | écrans de l'app |

Un fournisseur de réglages ne sera écrit que le jour où `scoring/` sera déplacé dans
`packages/scoring` (le deuxième compteur dira alors ce qui doit changer).

`scoring/` contient ses propres textes (`src/scoring/strings.json`) et son état d'écran
(sélection, titre et groupe choisi de « Nouvelle partie », groupe ouvert, nombre de
parties affichées dans l'Historique), en mémoire comme aujourd'hui (`useScoringUi()`).
**Accès aux données :** core expose `useStore<T>()` ; `scoring/` l'utilise avec
`T extends ScoringData` (le type qu'il définit) ; l'app ajoute ses propres champs
(`celeb`).

Les panneaux (fiche joueur, recadrage, groupe, Règles, saisie d'une manche) s'ouvrent
par le gestionnaire de panneaux de core (`usePanel()`) ; `scoring/` fournit
`useScoringPanels()` (`openPlayer`, `openNewPlayer`, `openGroup`) ; l'app ouvre
elle-même le panneau Règles et la saisie.

### Données enregistrées

Une seule clé AsyncStorage pour les données : `the-five-crowns.state.v1`, un objet JSON
(le module de mise à jour écrit aussi `core.lastUpdateCheck`, qui disparaît avec lui). TEST et PROD
sont deux apps Android distinctes : leurs données sont séparées par Android.

| Champ | Contenu | Lu par |
|---|---|---|
| `roster`, `games`, `groups` | joueurs, parties (en cours et terminées), groupes | `scoring/` |
| `activeId` | partie ouverte | `scoring/` |
| `n` | compteur pour fabriquer les identifiants (`r<n>`, `g<n>`, `q<n>`) | `scoring/` |
| `recent` | 10 dernières couleurs libres (`#rrggbb`) | `scoring/` |
| `theme`, `lang`, `fs`, `awake`, `vib` | réglages communs à toutes les apps | `packages/core` |
| `celeb` | réglage « animation de victoire » | app |

Formes exactes de `Player`, `Game`, `Group` : celles de `src/logic/types.ts` au commit
`9a105ff`, recopiées sans changement dans `src/scoring/types.ts`. Les couleurs gardent
leurs valeurs, y compris les jetons `'--s-heart'`, `'--x-pink'` : ce sont des
identifiants enregistrés, utilisés tels quels (aucune conversion).

La lecture reste « prudente » (comportement de `src/logic/persist.ts`) : un champ abîmé
est ignoré ou remplacé par sa valeur par défaut, avec exactement les mêmes défauts
(`theme` `system`, `fs` `normal`, `awake` faux sauf `true`, `vib` et `celeb` vrais sauf
`false`, `lang` gardée telle quelle et vérifiée seulement à l'usage) ; une photo n'est
acceptée que si c'est une image JPEG/PNG/WebP encodée, une couleur que si c'est un jeton
ou `#rrggbb`.

### Règles de jeu et de calcul (inchangées)

Les règles sont celles de `FONCTIONNALITES.md` §1 (calcul), §5–§8 (joueurs, groupes,
partie) et §9 (saisie d'une manche), dont le code de référence est `src/logic/rules.ts`,
`sheet.ts`, `game.ts` et `actions.ts` au commit `9a105ff`. L'essentiel :

*   11 manches ; à la manche 1 on a 3 cartes et l'atout est le 3, à la manche 11 on a
    13 cartes et l'atout est le Roi.
*   Valeurs : 3–10, Valet 11, Dame 12, Roi 13, atout 20, joker 50 ; 2 jeux, soit
    10 exemplaires par valeur et 6 jokers.
*   Un score n'est accepté que s'il est possible avec les cartes de la manche (sinon
    refus avec « le plus proche ») ; une manche n'est valide que si tous les scores sont
    saisis et qu'au moins un joueur est à 0.
*   Le plus petit total gagne ; ex æquo possibles ; le distributeur change à chaque
    manche.
*   Le menu ⋯ d'une partie permet d'annuler la dernière manche ; un message de
    7 secondes propose alors « Rétablir » (`FONCTIONNALITES.md` §8 et §9).

Ces règles sont protégées par les tests actuels, portés avec leurs valeurs attendues
inchangées.

### Écrans

Contenu de chaque écran : `FONCTIONNALITES.md`, sans changement.

| `FONCTIONNALITES.md` | Où |
|---|---|
| §2 Accueil, §3 Règles et cartes (écran et panneau 📖) | app |
| §8 Partie (en-tête, menu ⋯, bandeau de manche, onglets Classement / Tableau / Stats, boutons bas) | app, un fichier par partie de l'écran |
| §9 Saisie d'une manche | app |
| §10 Célébration | `scoring/` |
| §4 Parties terminées, §5 Joueurs et groupes, §6 Fiche joueur, §7 Nouvelle partie | `scoring/` |
| §11 Réglages | `packages/core` ; la ligne « Animation de victoire » est ajoutée par l'app |
| §12 Données | enregistrement de `packages/core` + lecture prudente de `scoring/` |
| §13 Apparence, accessibilité, bouton retour | `packages/core` (+ couleurs de cartes de l'app) |
| §14 À propos, bandeau TEST, mise à jour intégrée | `packages/core` (mise à jour : retirée, D8) |

L'écran de partie reste dans l'app : bandeau de manche, tableau (atout de chaque ligne)
et saisie par cartes sont propres aux 5 Rois. Il utilise les calculs de `scoring/`.

Règle de découpage : un fichier par écran ou par panneau, et un fichier par onglet pour
l'écran de partie ; un fichier par composant ou petite famille de composants dans core.

### Socle visuel commun (`packages/core`)

**Thème.** Un fournisseur de thème calcule les couleurs à partir du réglage (système /
clair / sombre). Les couleurs de base (fond, surfaces, texte, texte secondaire, traits,
vert, rouge) sont celles de la TEST n°13 (`src/ui/theme.ts`). Chaque app fournit sa
couleur principale (claire et sombre) et ses couleurs propres.
Le nouveau thème est rangé dans `packages/core/src/style/` (noms `StyleProvider`,
`useStyle`, `Palette`, `TEXT_SCALES`) pour ne pas entrer en conflit avec l'ancien
`packages/core/src/theme.ts`, retiré avec D8.

**Typographie.** Fredoka (titres) et DM Sans (texte) ; tailles multipliées par le réglage
« Taille du texte » ; zoom du téléphone limité à ×1,4 ; chiffres de même largeur pour
les scores. Valeurs : celles de la TEST n°13.

**Composants communs.** Ceux de `src/ui/kit.tsx`, `form.tsx` et `layout.tsx`, mêmes
rendus et mêmes libellés pour le lecteur d'écran : texte, bouton (plein, discret, petit,
danger, désactivé), bouton rond à symbole, bouton de suppression en 2 temps (nouveau
composant commun, qui remplace 3 copies du même comportement), carte, étiquette, titre
de section, barre de titre avec ←, lignes de liste, onglets, grille de chiffres, notes,
champ de saisie, puce, curseur, sélecteur de couleur libre, écran défilant avec barre
d'actions en bas, panneau qui monte du bas, message temporaire. L'avatar va dans
`scoring/`, la couronne et les symboles de cartes dans l'app.

**Interactions communes.** Bouton retour d'Android : ferme le panneau ouvert, sinon va à
l'écran parent, sinon quitte l'app. Vibration légère si le réglage est actif. Écran
maintenu allumé si le réglage est actif et si l'app le demande (Les 5 Rois le demande
sur l'écran de partie). Animations coupées si le téléphone demande moins d'animations.

**Traductions.** Un moteur commun (texte, pluriels des 8 langues, date courte) et un
dictionnaire par couche : core (textes communs), `scoring/`, app. Les textes sont
**déplacés, pas réécrits** : un test compare, langue par langue et clé par clé, l'union
des trois dictionnaires avec une copie figée des anciens `strings.json` et `extra.json`.
Seuls ajouts : les phrases de « À propos » (aujourd'hui en français seulement) et le
message de D5, dans les 8 langues. Répartition par préfixe de clé : voir 1.2 et 3.2.

**Navigation.** Selon D2 ; option A : `src/state/Nav.tsx` déplacé dans core et rendu
général (l'app donne la liste de ses écrans et de leurs parents, c'est-à-dire l'actuelle
table `BACK`). Signature en 2.3.

**Enregistrement.** Un seul magasin de données dans core, construit sur
`packages/core/src/storage.ts`, qui possède **tout** l'objet enregistré : une seule
copie en mémoire, une seule fonction de modification, une seule file d'écriture (la
dernière écriture gagne). Core lit lui-même les 5 réglages communs ; l'app fournit la
lecture prudente du reste. Comportement de `src/state/AppState.tsx`, plus la protection
D5 (une lecture ratée est distinguée de « rien d'enregistré »). Signature en 1.3.

**Mise à jour GitHub.** Selon D8. Option A : retirée avant la reconstruction
(tranche 0). Option B : `update.ts`, `UpdateBanner.tsx` et `theme.ts` ne changent pas
jusqu'à l'étape 4 ; `UpdateBanner` reste monté par l'app sur l'accueil et par
`AboutScreen` de core (c'est lui qui le monte aujourd'hui) ; la conversion du nouveau
thème vers l'ancien se fait dans core, reprise de `coreTheme()` (`src/ui/theme.ts`).

**Dépendances.** Les modules natifs (polices, écran allumé, langue du téléphone, zones de
l'écran, dessins SVG, barre d'état, fond de fenêtre) restent déclarés dans le
`package.json` de chaque app (Android doit les intégrer à l'app) ; core les déclare
comme `peerDependencies` (liste en 2.4). `npm run doctor` (expo-doctor) vérifie les
versions des modules de chaque app ; la cohérence avec les `peerDependencies` de core
est vérifiée par `npm install`.

### Variantes TEST et PROD

`app.config.ts` ne change pas : identifiants, noms, icônes, permission `VIBRATE`, micro
bloqué, architectures ARM. Seule exception : `REQUEST_INSTALL_PACKAGES` est retirée si
D8 = A.

### Vérifier le même comportement

1.  **Avant toute modification**, captures de référence de la TEST n°13 (commit
    `9a105ff`) dans la version web d'aperçu, avec un jeu de données fixe : chaque écran
    et chaque panneau, en clair et en sombre, en français, plus l'accueil et une partie
    en allemand et en « Très grande » taille.
2.  Chaque ligne de `FONCTIONNALITES.md` reçoit à la fin la mention de sa
    vérification après reconstruction : `· vérif : test`, `· vérif : capture` ou
    `· vérif : téléphone` (photo, vibration, écran allumé, bouton retour).
3.  Après la reconstruction, mêmes captures, comparées côte à côte ; chaque écart est
    corrigé ou expliqué dans la PR.
4.  Le propriétaire déroule les parcours 1 à 3 sur la TEST suivante. C'est sa
    validation.

## Alternatives envisagées

### Alternative A : retoucher le code actuel au lieu de le reconstruire

*   **Avantages :** moins de risque de régression.
*   **Inconvénients :** garde les noms et la structure hérités du HTML ; le découpage en
    couches demande de toute façon de toucher presque chaque fichier.
*   **Décision :** écartée ; le propriétaire a demandé une reconstruction complète le
    09/12/2026 (consigne de la session de travail). Le risque est réduit par les tranches
    (G6), les tests portés et la liste de parité.

### Alternative B : tout reconstruire d'un bloc, puis supprimer l'ancien code

*   **Avantages :** pas de période où ancien et nouveau code cohabitent.
*   **Inconvénients :** l'app ne remarche qu'à la toute fin ; une régression ne peut pas
    être rattachée à une étape.
*   **Décision :** écartée au profit des tranches (G6).

### Alternative C : changer aussi l'apparence

*   **Avantages :** un seul passage sur tous les écrans.
*   **Inconvénients :** impossible de distinguer une régression d'un changement voulu ; la
    famille verrait un changement en même temps que le passage à Google Play.
*   **Décision :** écartée.

### Alternative D : nouveau format de données ou nouveaux noms internes des couleurs

*   **Avantages :** noms plus clairs dans le code.
*   **Inconvénients :** migration ou conversion à chaque lecture : risque de perte de
    données, sans rien de visible pour la famille.
*   **Décision :** écartée ; le propriétaire a demandé « les mêmes données » (consigne du
    09/12/2026). Seule exception possible : D6.

### Alternative E : bibliothèque de composants (React Native Paper, Tamagui…)

*   **Avantages :** composants déjà testés, thèmes intégrés.
*   **Inconvénients :** style très différent à reconfigurer composant par composant,
    dépendance lourde à suivre à chaque SDK Expo.
*   **Décision :** écartée ; les composants nécessaires existent déjà dans l'app.

## Risques et limites

| Risque | Conséquence | Parade |
|---|---|---|
| Régression pendant la reconstruction | La famille perd une fonction | Tranches avec `check` vert ; tests portés à l'identique ; liste de parité ; TEST sur ton téléphone avant tout passage en prod |
| Lecture des données ratée au démarrage | Toutes les données écrasées | D5 |
| Données trop grosses (photos copiées) | L'app ne s'ouvre plus normalement après ≈ 50 parties avec photos | D6 ; D5 évite au moins la perte |
| Photo, recadrage, vibration, écran allumé : impossibles à tester hors téléphone | Régression visible seulement sur téléphone | Lignes marquées « sur téléphone » dans la liste de parité |
| Contournement de la règle d'imports | `scoring/` ne peut plus être déplacé d'un bloc | Règle ESLint + test qui vérifie qu'elle se déclenche |
| La famille reçoit reconstruction et passage à Play en même temps | Deux sources possibles pour un problème | D7 ; TEST plus longue |
| Pas de retour arrière en PROD | Une PROD fautive reste en place | Retour arrière Play (republier l'ancien code avec un numéro plus grand) prévu à l'étape 4 |
| Bibliothèque de test incompatible (D4) | Pas de test de parcours automatique | Installée et vérifiée dès la tranche 0 ; option B sinon |

## Exigences non fonctionnelles

*   **Données et vie privée :** aucune donnée ne quitte le téléphone ; le seul accès
    réseau est la vérification de mise à jour GitHub, supprimée par D8 (ou à l'étape 4).
*   **Taille des données :** un test calcule la taille du JSON pour un jeu « grande
    famille » (8 joueurs, tous avec photo de 160 px, 500 parties terminées) et pour
    50 parties à 4 joueurs avec photos. Il **échoue** si le même jeu **sans photo**
    dépasse 2 Mo ; avec photos, il affiche seulement la taille (sert à D6). (Le
    stockage simulé des tests n'a pas de limite : on mesure la taille, pas le
    comportement du téléphone.)
*   **Démarrage :** temps entre l'appui sur l'icône et l'accueil, mesuré par le
    propriétaire à l'œil sur son téléphone : pas de différence perceptible avec la TEST
    n°13.
*   **Taille de l'APK :** ±5 % de 36 Mo.

## Livraison et retour arrière

*   **Une branche de travail et une pull request (PR) vers `develop`.** `CLAUDE.md` prévoit
    de travailler directement sur `develop`. Le propriétaire a demandé une PR pour ce
    travail (exception), relue automatiquement avant fusion. Une PR est une demande de
    fusion que l'on peut relire et commenter sur GitHub avant d'accepter.
*   **Un commit par tranche** dans la PR : chaque tranche peut être annulée seule.
*   **Après la fusion dans `develop`**, `build-test.yml` fabrique la TEST suivante (même
    fonctionnement qu'aujourd'hui). Claude écrit alors la comparaison avec la 1.0.2
    (changements, régressions possibles) dans
    `docs/designs/reviews/the-five-crowns/comparaison-1.0.2.md` et te la résume.
*   **Retour arrière en TEST :** `git revert` (un commit qui annule un autre commit) de la
    fusion sur `develop` ; la TEST suivante reprend l'ancienne app et les données restent
    lisibles.
*   **Retour arrière en PROD :** n'existe pas encore (workflow 3) ; à écrire à l'étape 4,
    car Google Play refuse un numéro de version plus petit.

--------------------------------------------------------------------------------

## Annexes

### Ressources

*   [`CLAUDE.md`](../../CLAUDE.md) : règles de la collection (sections 2 à 5, 8).
*   [`FONCTIONNALITES.md`](../../apps/game/the-five-crowns/FONCTIONNALITES.md).
*   Code de la TEST n°13 : commit `9a105ff` ; code de la 1.0.2 : commit `e16dba1`.

### Améliorations futures

*   `packages/scoring`, quand un deuxième compteur arrive (déplacement de `src/scoring/`).
*   Enregistrer les parties terminées à part (une clé par partie), si le test de taille
    montre que les parties seules approchent la limite.
*   Sauvegarde / restauration des données vers un fichier (changement de téléphone).

--------------------------------------------------------------------------------

## Plan d'implémentation détaillé (Detailed Implementation Plan)

Écrit pour les choix du propriétaire (09/12/2026) : D1 A, D2 A, D3 A, D4 A, D5 A, D6 B,
D7 A, D8 A. Aucun code n'est
écrit dans ce document ; les signatures ci-dessous fixent les interfaces.

**Conventions.**

*   Chemins : `core/…` = `packages/core/src/…` ; `src/…` et `test/…` =
    `apps/game/the-five-crowns/src/…` et `…/test/…`.
*   Actions : **Créer** (le fichier n'existe pas), **Modifier** (il existe, il est
    changé), **Supprimer**, **Porter** (un test existant pointe vers le nouveau code ;
    seules ses lignes `import` changent, ses valeurs attendues jamais).
*   « Repris de » : comportement et valeurs du fichier cité (commit `9a105ff`) conservés,
    code réécrit.
*   Chaque tranche est un commit. Contrôle de fin de tranche (G6) : `npm run check` et
    captures de l'accueil et d'une partie (script de 0.2).
*   **Relais :** un ancien fichier encore importé n'est pas supprimé ; il devient un
    relais (il réexporte la nouvelle version) et disparaît dans la tranche où son
    dernier utilisateur disparaît. Les relais sont listés à chaque tranche.

### Tranche 0 — Préparation

#### 0.1 `test/fixtures/state-ref.json` (Créer)

*   Produit une seule fois par `test/fixtures/build-ref.test.ts` (Créer ; ignoré sauf si
    `REF_WRITE=1`), qui utilise les fonctions de `src/logic/actions.ts` du commit
    `9a105ff` : 5 joueurs (un avec photo, une couleur libre), 2 groupes, 3 parties
    terminées, une partie en cours à la manche 6 avec détail des cartes, tous les
    réglages différents de leur valeur par défaut, `recent` rempli.
*   `compat.test.ts` (1.5) compare des **objets** (égalité profonde), pas des octets :
    Prettier reformate les fichiers JSON.

#### 0.2 `scripts/screens.mjs` (Créer) ; `docs/designs/captures/the-five-crowns/ref/` (Créer)

*   Script Playwright (déjà installé dans l'environnement) : lance l'aperçu web
    (`STUDIO_PREVIEW_WEB=1`), charge `state-ref.json`, enregistre une capture par écran
    et par panneau, en clair et en sombre (français), plus l'accueil et une partie en
    allemand et en taille « Très grande ». Option `--quick` : accueil et partie
    seulement (contrôle de fin de tranche).
*   Captures de référence de la TEST n°13 rangées dans `…/ref/` ; celles de la
    reconstruction dans `…/new/` (tranche 5). Supprimées du dossier après ta
    validation ; l'historique git les garde.

#### 0.3 `test/fixtures/strings-ref.json` (Créer)

*   Copie figée de `src/i18n/strings.json` + `src/i18n/extra.json` (clés réunies).

#### 0.4 `package.json` racine, `package-lock.json`, `jest.config.js` (Modifier) ; `jest.setup.js` (Créer)

*   `@testing-library/react-native` en `devDependencies` (D4) ; un test minimal qui
    affiche un `<Text>` vérifie sa compatibilité avec React 19.3, React Native 0.88 et
    jest-expo 58. Si elle échoue : D4 option B, et `flow.test.tsx` (4.5) est retiré du
    plan.
*   `jest.setup.js` charge le stockage simulé officiel
    (`@react-native-async-storage/async-storage/jest/async-storage-mock`).

#### 0.5 Retrait de la mise à jour GitHub (D8 = A)

*   Supprimer : `core/update.ts`, `core/UpdateBanner.tsx`,
    `packages/core/test/update.test.ts`.
*   Modifier : `core/AboutScreen.tsx` (ne monte plus `UpdateBanner`), `core/index.ts`,
    `packages/core/package.json` (retire `expo-file-system`, `expo-intent-launcher`),
    `src/App.tsx` (retire le bandeau de l'accueil),
    `apps/game/the-five-crowns/package.json` (mêmes modules),
    `apps/game/the-five-crowns/app.config.ts` (retire `REQUEST_INSTALL_PACKAGES`),
    `test/app-config.test.ts` si elle cite la permission, `package-lock.json`,
    `CLAUDE.md` §3 et §5 (module retiré).
*   `core/theme.ts` reste (type de « À propos » et du bandeau TEST) jusqu'en 2.4.
*   Si D8 = B : cette tâche disparaît ; 1.1 ajoute `toLegacyTheme()` (repris de
    `coreTheme()`), et `AboutScreen` reçoit `showUpdate?: boolean` (faux par défaut,
    vrai pour Les 5 Rois).

### Tranche 1 — Thème, traductions et enregistrement dans core

#### 1.1 `core/style/palette.ts`, `core/style/color.ts`, `core/style/fonts.ts`, `core/style/StyleProvider.tsx`, `core/style/index.ts` (Créer)

*   `palette.ts` : couleurs de base claires et sombres, `TEXT_SCALES`
    (`vsmall` 0,8 · `small` 0,9 · `normal` 1 · `large` 1,12 · `xl` 1,25), repris de
    `src/ui/theme.ts`.
*   `color.ts` : `mix`, `alpha` (de `src/ui/theme.ts`) ; `isHex`, `hex2hsv`, `hsv2hex`,
    `readable` (de `src/logic/colors.ts`).
*   `fonts.ts` : chargement de Fredoka et DM Sans par core lui-même ; `FONTS`.
*   `StyleProvider` : `{ accent: { light: string; dark: string }; extra?: Record<string,
    { light: string; dark: string }> ; children }` ; `useStyle(): { pal: Palette; scale:
    number; dark: boolean }` ; règle le fond de fenêtre et la barre d'état comme
    `src/App.tsx`.
*   Exports sous ces noms seulement (aucun conflit avec `FontSize`, `Theme` de
    `core/theme.ts`).

#### 1.2 `core/i18n/engine.ts`, `core/i18n/I18nProvider.tsx`, `core/i18n/strings.json` (Créer)

*   Moteur repris de `src/i18n/index.ts` : `t(clé, valeurs?)`, pluriels des 8 langues,
    date courte ; fusionne les dictionnaires dans l'ordre core → `scoring/` → app.
*   `core/i18n/strings.json` reçoit les blocs `langs` et `locale` et les clés `back`,
    `cancel`, `save`, `close`, `ok`, `validate`, `confirmdel`, `set.*` (dont `set.about`,
    qui vient de `extra.json`), `theme.*`, `size.*` ; clés nouvelles `about.*` et
    `data.unreadable` (D5), en 8 langues.
*   `save.full` (« la partie… anciennes parties ou des photos ») reste dans l'app : son
    texte parle du jeu.

#### 1.3 `core/store/store.tsx`, `core/store/settings.ts`, `core/store/UnreadableBanner.tsx` (Créer) ; `core/storage.ts` (Modifier)

*   `core/storage.ts` : ajoute `readJSON(clé): Promise<{ status: 'empty' } | { status:
    'ok'; value: unknown } | { status: 'error' }>` ; une erreur de lecture **ou** un
    JSON invalide donne `'error'`. `loadJSON`, `saveJSON`, `removeKey` restent.
*   `core/store/settings.ts` : `CoreSettings = { theme: 'system'|'light'|'dark'; lang?:
    string; fs: TextSize; awake: boolean; vib: boolean }` ;
    `readSettings(brut: unknown): CoreSettings` (mêmes défauts qu'aujourd'hui).
*   `core/store/store.tsx` (tel que codé) :
    `<StoreProvider storageKey read empty loading>` ; `read(brut: unknown): T` est la
    lecture prudente de l'app, puis core relit les réglages communs par-dessus
    (`loadData`) ; `useStore<T extends CoreSettings>(): { data: T; update(f): T; get():
    T; readOnly: boolean; writeFailed: boolean }`.
*   Écritures : une file, la dernière gagne ; `writeFailed` devient vrai après un
    échec et redevient faux à la prochaine écriture réussie ; l'app affiche alors
    « Mémoire pleine » (`save.full`, texte du jeu), une fois par série d'échecs.
*   D5 : `status 'error'` → `data = empty()`, `readOnly = true`, aucune écriture,
    bandeau permanent `data.unreadable` (`UnreadableBanner`).
*   Les champs inconnus sont abandonnés, comme aujourd'hui (`normalize()`).

#### 1.4 App : `src/state/AppState.tsx`, `src/App.tsx`, `src/ui/theme.ts`, `src/i18n/index.ts` (Modifier) ; `src/store.ts`, `src/i18n/game-strings.json` (Créer) ; `src/i18n/strings.json`, `src/i18n/extra.json` (Supprimer)

*   `src/store.ts` : clé `the-five-crowns.state.v1`, `read` = `normalize()` actuel de
    `src/logic/persist.ts` (inchangé) ; `src/game/style.ts` : couleurs propres au jeu.
*   `useApp()` reste une **façade** jusqu'en 4.4 et rend exactement le même objet :
    `s` = `useStore().data`, `update`, `get` = ceux de `useStore()`, `tr` =
    `useI18n().t`, `pal` et `scale` = `useStyle()`, `buzz`, `toast`, `showToast`,
    `hideToast` inchangés. Aucun écran n'est modifié.
*   `src/ui/theme.ts` : relais (réexporte `core/style` ; garde `SUIT_TOKENS`,
    `resolveColor`, `coreTheme`). `src/i18n/index.ts` : relais vers `core/i18n`.
*   `src/i18n/game-strings.json` : toutes les clés non reprises par core.

#### 1.5 Tests

*   `packages/core/test/color.test.ts` (Créer) : `mix`, `alpha`, `hex2hsv`/`hsv2hex`
    aller-retour, `readable`.
*   `packages/core/test/i18n.test.ts` (Créer) : moteur seulement (pluriels, valeurs,
    fusion, clé absente). `test/i18n.test.ts` (Porter) garde ses assertions sur les
    textes du jeu.
*   `packages/core/test/store.test.ts` (Créer, rendu par la bibliothèque de 0.4) :
    ordre des écritures ; `writeFailed` puis remis à zéro ; lecture
    `'error'` → `readOnly` et aucune écriture ; JSON invalide → même chose ; `'empty'`
    → `empty()` et écritures normales.
*   `packages/core/test/settings.test.ts` (Créer) : défauts de `readSettings`.
*   `test/compat.test.ts` (Créer) : `state-ref.json` relu = `state-ref-read.json` (ces
    données telles que la TEST n°13 les relit, fabriquées par son code) ; relu puis
    réécrit = identique.
*   `test/style.test.ts` (Créer) : couleurs claires et sombres identiques à celles de
    la TEST n°13 (`test/fixtures/palette-ref.ts`).
*   `test/strings.test.ts` (Créer) : union des dictionnaires = `strings-ref.json` +
    clés nouvelles listées dans le test.
*   `test/persist.test.ts` : inchangé (il vise `src/logic/persist.ts`, qui existe
    encore) ; porté une seule fois, en 4.4.
*   Relais à la fin de la tranche : `src/ui/theme.ts`, `src/i18n/index.ts`,
    `useApp()`.

### Tranche 2 — Composants, navigation et réglages dans core

#### 2.1 `core/ui/` (Créer) : `Txt.tsx`, `Btn.tsx`, `IconBtn.tsx`, `ConfirmBtn.tsx`, `Card.tsx`, `Tag.tsx`, `TopBar.tsx`, `rows.tsx`, `Seg.tsx`, `StatGrid.tsx`, `text.tsx`, `form.tsx`, `ColorPicker.tsx`, `Screen.tsx`, `Panel.tsx`, `Toast.tsx`, `index.ts`

*   Repris de `src/ui/kit.tsx`, `form.tsx`, `layout.tsx` (sauf `Avatar`, `AvatarRow`,
    `Crown`, `SuitIcon`). La puce reçoit un élément à afficher devant le nom.
    `ConfirmBtn` remplace les 3 copies de la suppression en 2 temps.

#### 2.2 `src/scoring/Avatar.tsx`, `src/game/Crown.tsx`, `src/game/SuitIcon.tsx` (Créer)

*   Sortis de `kit.tsx`. `Avatar.tsx` garde provisoirement ses imports actuels
    (`src/logic/persist.ts`, `src/ui/theme.ts`) : la règle d'imports n'existe qu'à
    partir de 3.4, et il est modifié en 3.3.

#### 2.3 `core/nav/createNav.tsx`, `core/panel/PanelHost.tsx`, `core/settings/SettingsScreens.tsx`, `core/device.ts`, `core/AppShell.tsx` (Créer)

*   `createNav<S extends string>(parents: Record<S, S | null>, start: S)` →
    `{ NavProvider, useNav(): { view: S; go(v: S): void; back(): boolean } }` ;
    `back()` va au parent, rend `false` à la racine.
*   `PanelHost` : `usePanel(): { open(contenu: ReactNode): void; close(): void; isOpen:
    boolean }`, un panneau à la fois, comme aujourd'hui.
*   `AppShell` : zones de l'écran, polices, `StyleProvider`, `I18nProvider`,
    `StoreProvider`, `NavProvider`, `PanelHost`, messages, bandeau TEST, bandeau D5.
    Bouton retour d'Android : `isOpen` → `close()` ; sinon `back()` ; sinon quitte.
*   `SettingsScreens` : repris de `src/screens/Settings.tsx` ;
    `extraComfortRows?: ReactNode` (l'app y met « Animation de victoire »).
*   `device.ts` : vibration (si `vib`), écran allumé (`useKeepAwake(actif)` si
    `awake`), « moins d'animations ».

#### 2.4 `core/AboutScreen.tsx`, `core/TestBanner.tsx`, `core/index.ts`, `packages/core/package.json` (Modifier) ; `core/theme.ts` (Supprimer)

*   « À propos » et le bandeau TEST passent à `useStyle()` et aux traductions.
*   `peerDependencies` : `react`, `react-native`, `@react-native-async-storage/async-storage`,
    `expo-font`, `@expo-google-fonts/fredoka`, `@expo-google-fonts/dm-sans`,
    `expo-keep-awake`, `expo-localization`, `react-native-safe-area-context`,
    `react-native-svg`, `expo-status-bar`, `expo-system-ui` (versions : celles de
    l'app). Celles qu'utilise déjà la tranche 1 y sont ajoutées dès la tranche 1.

#### 2.5 App : écrans basculés sur core ; `src/App.tsx` (Modifier) ; `src/ui/kit.tsx`, `src/ui/form.tsx`, `src/ui/layout.tsx`, `src/state/Nav.tsx`, `src/screens/Settings.tsx` (Supprimer)

*   Tous les fichiers de `src/screens/` importent les composants de `core/ui` au lieu
    de `src/ui/`. `src/nav.ts` (Créer) : `createNav` avec la table `BACK` actuelle ;
    `go('history')` remet aussi l'Historique à 60 parties, comme aujourd'hui (fait par
    l'écran Historique à son ouverture).
*   État d'écran de la partie (`tab`, `rtab`, `acc.live`) : `src/game/gameUi.ts`
    (Créer), en mémoire, gardé quand on quitte et revient sur l'écran, comme aujourd'hui.
    `celebrate` (jamais lu) n'est pas repris.

#### 2.x Écarts au plan, tels que codés (tranche 2)

*   **Pas de `PanelHost` dans core** : les panneaux sont des fenêtres Android (`Modal`)
    qui se ferment déjà d'elles-mêmes avec le bouton retour. Le gestionnaire de panneaux
    de l'app (`src/screens/panels.tsx`) reste jusqu'à la tranche 3.
*   **Navigation** : core fournit `NavProvider`/`useNav()` (sans fabrique `createNav`,
    comme pour le magasin) et `CORE_PARENTS` (écrans Réglages). `src/nav.ts` contient la
    table `BACK`. `src/state/Nav.tsx` reste une **façade** (même `useNav()` qu'avant :
    `ui`, `setUi`, `go`) jusqu'aux tranches 3 et 4, où `sel`, `title`, `gid`, `histN`
    partent dans `scoring/` et `tab`, `rtab`, `acc` dans `src/game/gameUi.ts`.
*   **Réglages** : `core/settings/SettingsScreens.tsx` exporte `CheckRow` et
    `coreScreen(vue, lignesConfort)` ; « À propos » et le bandeau TEST utilisent le
    nouveau thème et les traductions ; `core/theme.ts` est supprimé.
*   **Messages** : `ToastProvider`/`useToast()`/`ToastHost` dans core ; la façade
    `useApp()` les relaie.
*   `ConfirmBtn` est créé dans core ; il remplace les 3 copies quand les écrans qui les
    contiennent sont réécrits (tranches 3 et 4).
*   `scripts/compare-screens.py` compare deux dossiers de captures au pixel près.

#### 2.6 Tests : `packages/core/test/nav.test.tsx` (Créer)

*   Retour depuis `group` → `players` ; retour avec un panneau ouvert → le panneau se
    ferme, l'écran reste ; retour depuis l'accueil → `back()` rend `false` (l'app
    quitte) ; `go()` puis `back()` revient au parent, pas à l'écran précédent.

### Tranche 3 — `src/scoring/`

#### 3.1 Vérification des dépendances (première tâche, avant d'écrire)

*   Les imports actuels de `History.tsx`, `Victory.tsx`, `panels.tsx`, `Players.tsx`,
    `Setup.tsx`, `common.ts`, `logic/game.ts`, `logic/actions.ts`, `logic/persist.ts`
    sont comparés au tableau « Ce que `src/scoring/` reçoit » ; tout écart y est ajouté
    (commit de ce document) avant de coder.

#### 3.2 `src/game/scoring-config.ts`, `src/scoring/types.ts`, `game.ts`, `stats.ts`, `actions.ts`, `persist.ts`, `colors.ts`, `format.ts`, `ui.ts`, `panels.ts`, `strings.json`, `index.ts` (Créer) ; `src/i18n/game-strings.json`, `src/screens/common.ts` (Modifier)

| Aujourd'hui | Devient |
|---|---|
| `logic/rules.ts` : `ROUNDS`, `MAXP` | `src/game/scoring-config.ts` (même noms) ; `logic/rules.ts` les réexporte jusqu'en 4.1 |
| `logic/game.ts` (`isDone`, totaux, classement…) | `scoring/game.ts`, mêmes signatures (lit `ROUNDS` dans la configuration) |
| `logic/actions.ts` sauf `saveSheet` | `scoring/actions.ts`, mêmes signatures |
| `logic/actions.ts` : `saveSheet(s, id, sheet)` | `src/game/entry.ts` (4.1), même signature, qui appelle `scoring/actions.ts` `saveRound(s, id, scores, detail)` (Créer) |
| `logic/colors.ts` : `pushRecent` | `scoring/colors.ts` ; `resolveColor(jeton, sombre)` lit `TOKEN_COLORS` |
| `logic/colors.ts` : `COLOR_TOKENS`, `SUIT_TOKENS` | `src/game/scoring-config.ts` (`COLOR_TOKENS`), `src/game/colors.ts` (`SUIT_TOKENS`, une seule copie) |
| `logic/persist.ts` : `okPhoto`, `okColor`, lecture des joueurs, groupes, parties | `scoring/persist.ts` : `readScoring(brut): ScoringData` |
| `screens/common.ts` : `gameName`, `namesOf`, `winsText` | `scoring/format.ts` ; `common.ts` devient un relais |
| `UiState` : `sel`, `title`, `gid`, `histN` | `scoring/ui.ts` : `useScoringUi()` |
| `panels.tsx` : `openPlayer`, `openNewPlayer`, `openGroup` | `scoring/panels.ts` : `useScoringPanels()` sur `usePanel()` |

*   Textes : une clé (hors core) utilisée par au moins un fichier de `scoring/` va de
    `game-strings.json` à `scoring/strings.json` ; les autres restent dans l'app. Les
    dictionnaires étant fusionnés, une clé utilisée des deux côtés marche partout. La
    répartition est faite par recherche des clés dans le code (pas à la main) et
    vérifiée par `strings.test.ts`.

#### 3.3 `src/scoring/PlayerPanel.tsx`, `CropPanel.tsx`, `GroupPanel.tsx`, `Swatches.tsx`, `Players.tsx`, `GroupScreen.tsx`, `History.tsx`, `Setup.tsx`, `Victory.tsx` (Créer) ; `src/scoring/Avatar.tsx` (Modifier) ; `src/screens/panels.tsx`, `Players.tsx`, `History.tsx`, `Setup.tsx`, `Victory.tsx` (Supprimer) ; `src/App.tsx`, `src/screens/Game.tsx`, `src/screens/Home.tsx` (Modifier)

*   Repris des fichiers supprimés. `cropGeom`, `clampCrop` vont dans `CropPanel.tsx`.
*   `Avatar.tsx` utilise `badge` et `resolveColor` de `scoring/`.
*   Le panneau Règles (`RulesPanel`) est ouvert par l'app avec `usePanel()`.

#### 3.4 `eslint.config.js` (Modifier) ; `test/layers.test.ts` (Créer)

*   Règle `import/no-restricted-paths` (chemins depuis la racine du dépôt) :
    *   cible `packages/core/src`, interdit `apps` ;
    *   cible `apps/game/the-five-crowns/src/scoring`, interdit
        `apps/game/the-five-crowns/src`, sauf `./scoring` et
        `./game/scoring-config.ts` ;
    *   cible `apps/game/the-five-crowns/src`, interdit
        `apps/game/the-five-crowns/src/scoring`, sauf `./scoring/index.ts`, pour tout
        fichier hors de `scoring/`.
*   `layers.test.ts` : `new ESLint().lintText(code, { filePath })` avec un chemin
    virtuel dans `src/scoring/` et un import interdit → une erreur de cette règle ;
    même chose avec un import autorisé → aucune. Aucun fichier interdit sur disque.

#### 3.5 Tests : `test/game.test.ts`, `test/actions.test.ts` (Porter)

*   Imports vers `src/scoring/index.ts` ; les assertions de `actions.test.ts` sur
    `saveSheet` (lignes 62-63) importent `saveSheet` de `src/game/entry.ts` (4.1) : en
    tranche 3, depuis le relais `src/logic/actions.ts`.

#### 3.x Écarts au plan, tels que codés (tranche 3)

*   **Configuration** (`src/game/scoring-config.ts`) : `ROUNDS`, `MAXP`, `Crown`,
    `COLOR_TOKENS`, `ROUTES` comme prévu. À la place de `badge(joueur)`, `RAIN` et
    `TOKEN_COLORS` : les composants `Badge` et `RainGlyph` (dessinés par
    `src/game/scoring-glyphs.tsx`), `KINDS` (nombre de symboles, 5),
    `DEFAULT_TOKENS`/`defaultColor(i)` et `FALLBACK_TOKEN`. Les couleurs réelles des
    jetons viennent déjà du thème (`pal.tokens`, rempli par `FIVE_CROWNS_STYLE`) :
    `resolveColor(pal, jeton)` les lit là, sans deuxième table.
*   **État d'écran** (`scoring/ui.tsx`, `useScoringUi()`) : `sel`, `title`, `gid`, avec
    `openSetup(sel)` et `openGroupScreen(gid)`. Le nombre de parties affichées dans
    l'Historique et l'onglet de la partie deviennent des états locaux de leur écran :
    ils étaient déjà remis à zéro à chaque ouverture, le comportement est le même.
*   **Panneaux** : pas de gestionnaire dans core (voir 2.x) ; `scoring/panels.tsx`
    fournit `useScoringPanels()` ; le panneau Règles est ouvert par l'écran de partie.
    Les deux suppressions en 2 temps (joueur, groupe) utilisent `ConfirmBtn` de core.
*   **Manche** : `scoring/actions.ts` a `withRound(partie, n°, points, détail)` et
    `saveRound(...)` ; `saveSheet` (relais `src/logic/actions.ts`) et `applySheet`
    s'en servent jusqu'à la tranche 4.
*   **Données** : `readScoring` ne lit que les données de jeu ; `normalize` (relais)
    y ajoute `readSettings` de core et `celeb`.
*   **Textes** : 78 clés passent dans `scoring/strings.json` (recherche automatique des
    clés dans `scoring/`) ; `strings.test.ts` vérifie les deux dictionnaires ensemble et
    qu'aucune clé n'est en double.
*   **Règle d'imports** : la cible « reste de l'app » s'écrit
    `src/{!(scoring)/**/*,*}` ; `layers.test.ts` charge `eslint.config.js` lui-même
    (Jest ne sait pas le faire).
*   Les relais `src/logic/*` et `src/screens/common.ts` importent l'index de `scoring/`
    et disparaissent en tranche 4.

### Tranche 4 — Le jeu des 5 Rois

#### 4.1 `src/game/rules.ts`, `src/game/entry.ts`, `src/game/colors.ts` (Créer)

*   Repris de `src/logic/rules.ts`, `src/logic/sheet.ts` (+ `saveSheet`),
    `src/logic/colors.ts` (`SUIT_TOKENS` et couleurs de cartes).

#### 4.2 `src/screens/Home.tsx`, `src/screens/Rules.tsx` (Modifier) ; `src/screens/ScoreEntry.tsx`, `src/screens/game/GameScreen.tsx`, `GameHeader.tsx`, `GameMenu.tsx`, `RoundBanner.tsx`, `WinBanner.tsx`, `RankTab.tsx`, `TableTab.tsx`, `StatsTab.tsx` (Créer)

*   Repris de `Sheet.tsx` (saisie) et `Game.tsx` (`MenuBox` → `GameMenu.tsx`,
    `WinBanner` → `WinBanner.tsx`).

#### 4.3 `src/App.tsx`, `src/nav.ts`, `src/store.ts` (Modifier)

*   `App.tsx` : `AppShell` + écrans. `store.ts` : `read` = `readSettings` (core) +
    `readScoring` (`scoring/`) + `celeb` ; exporte `normalize(brut)` pour le test.

#### 4.4 Supprimer `src/logic/*`, `src/state/*`, `src/ui/theme.ts`, `src/i18n/index.ts`, `src/screens/common.ts`, `src/screens/Game.tsx`, `src/screens/Sheet.tsx`

*   Fin des relais et de la façade `useApp()` : chaque écran importe directement de
    core, `scoring/` et `src/game/`. `test/persist.test.ts` (Porter) importe
    `normalize` de `src/store.ts`.

#### 4.5 Tests : `test/rules.test.ts`, `test/entry.test.ts` (ex-`sheet.test.ts`) (Porter) ; `test/size.test.ts`, `test/flow.test.tsx` (Créer)

*   `size.test.ts` : voir « Exigences non fonctionnelles ».
*   `flow.test.tsx` : créer 3 joueurs depuis « Nouvelle partie » → lancer → saisir une
    manche (un joueur à 0) → le classement affiche le bon ordre ; une manche sans
    joueur à 0 est refusée.

#### 4.x Écarts au plan, tels que codés (tranche 4)

*   **Textes du jeu** : `src/i18n/game-strings.json` devient `src/game/strings.json` ;
    `src/game/i18n.ts` fournit `useGameI18n()` (traducteur de core + `wildName`).
*   **État d'écran du jeu** : `src/game/gameUi.tsx` (`useGameUi()` : onglet des Règles,
    section « En cours » de l'accueil). L'onglet de la partie est un état local de
    `GameScreen` (voir 3.x).
*   **Données** : `src/store.ts` définit `FiveCrownsState` et `normalize`, utilisés par
    `compat.test.ts`, `persist.test.ts` et `build-ref.test.ts`.
*   **« Mémoire pleine »** : le message est affiché par la racine commune de core (texte
    général « tes données… » dans core) ; Les 5 Rois garde son propre texte, qui le
    remplace.
*   **`build-ref.test.ts`** n'écrit plus les fichiers de référence : il rejoue les mêmes
    actions avec le code reconstruit et vérifie qu'il refait exactement les mêmes données.
*   **`flow.test.tsx`** affiche l'app entière (marges d'écran simulées par la
    bibliothèque) et vérifie aussi la ligne enregistrée sur le téléphone.
*   **`size.test.ts`**, résultat : sans photo, 8 joueurs et 500 parties = 0,58 Mo ;
    avec photos, 54 Mo (8 joueurs, 500 parties) et 2,8 Mo (4 joueurs, 50 parties), parce
    que chaque partie garde une copie des photos. À traiter avec D6 avant Google Play.
*   Le menu, l'en-tête et les onglets de la partie sont dans `src/screens/game/` ; la
    saisie s'appelle `ScoreEntry`.

### Tranche 5 — Modèle d'app, comparaison et documentation

#### 5.1 `templates/app/` (Créer)

*   `package.json` (nom `@studio-outlap/template-app`, mêmes dépendances que Les 5 Rois
    moins photo, recadrage et SVG de cartes), `app.config.ts` (deux variantes,
    identifiant `com.studio_outlap.templateapp`), `assets/icon.png`,
    `assets/icon-test.png` (icône neutre), `index.ts`, `tsconfig.json`,
    `src/App.tsx` (`AppShell`, un écran d'accueil, Réglages, À propos),
    `test/app-config.test.ts`, `README.md`.
*   `README.md` : copier le dossier, puis changer le nom du paquet, l'identifiant, le
    nom affiché, la couleur principale, les icônes et, dans `tsconfig.json`, le chemin
    `extends` (`../../` dans le modèle, `../../../` dans `apps/<type>/<nom>`). Le
    parcours 4 compte donc ces changements.

#### 5.2 `package.json` racine, `package-lock.json`, `scripts/doctor.mjs` (Modifier) ; `scripts/typecheck.mjs` (Créer)

*   `templates/*` ajouté aux `workspaces`. `typecheck.mjs` : pour chaque dossier de
    `packages/*`, `apps/*/*` et `templates/*` qui contient un `tsconfig.json`, lance
    `tsc --noEmit -p <dossier>` ; échoue si un seul échoue. `doctor.mjs` vérifie aussi
    `templates/app`. `scripts/list-apps.mjs` inchangé (le modèle n'est jamais construit
    ni publié).

#### 5.3 `apps/game/the-five-crowns/FONCTIONNALITES.md` (Modifier) ; `docs/designs/captures/the-five-crowns/new/` (Créer)

*   Mention `· vérif : test | capture | téléphone` à la fin de chaque ligne.
*   Captures complètes de la reconstruction (`scripts/screens.mjs`), comparées à
    `…/ref/` ; chaque écart corrigé ou expliqué dans la PR.

#### 5.x Écarts au plan, tels que codés (tranche 5)

*   **Modèle** : en plus de la liste prévue, `src/Home.tsx`, `src/nav.ts`,
    `src/store.ts`, `src/style.ts`, `src/strings.json` (français et anglais, les autres
    langues prennent le français) et `test/app.test.tsx` (accueil → Réglages → À propos).
    `react-native-svg` reste dans ses dépendances : core en a besoin (sélecteur de couleur).
*   `doctor.mjs` ajoute le modèle à la liste des apps vérifiées ; `list-apps.mjs` est
    inchangé (le modèle n'est jamais compilé ni publié).
*   **Captures** : pas de dossier `new/`, les 34 captures refaites étant identiques à
    `ref/` ; le résultat et la commande sont dans `captures/the-five-crowns/README.md`.
*   `FONCTIONNALITES.md` : la ligne « Enregistrer une manche » disait « toast + Annuler » ;
    le code (et la TEST n°13) n'affiche aucun message, à la demande du propriétaire.
    La ligne est corrigée.

### Plan de vérification

*   **Par tranche :** `npm run check` ; `node scripts/screens.mjs --quick`.
*   **À la fin :** captures complètes comparées ; les 7 tests portés (`rules`,
    `sheet` → `entry`, `game`, `actions`, `persist`, `i18n`, `app-config`) avec leurs
    valeurs inchangées ; nouveaux tests (`compat`, `strings`, `store`, `settings`,
    `color`, `nav`, `layers`, `size`, `flow`).
*   **Revue de la PR :** `/code-review` (demandé par le propriétaire pour ce travail,
    bien que `CLAUDE.md` §7 le classe « non utilisé ») et `/security-review` (exigé par
    `CLAUDE.md` avant une promotion) ; le plugin `security-guidance` est actif pendant
    l'écriture. Sont corrigés : tout bogue et tout constat de sécurité ; les remarques
    de style sont listées dans la PR.
*   **Après la fusion dans `develop` :** TEST fabriquée par `build-test.yml` ;
    comparaison avec la 1.0.2 écrite (voir « Livraison ») ; le propriétaire déroule les
    parcours 1 à 3.

--------------------------------------------------------------------------------

<!-- Provenance: Indicates initial structural drafting via EGM. -->

*Drafted with EGM*
