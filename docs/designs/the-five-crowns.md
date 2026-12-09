# Les 5 Rois — reconstruction et base commune des compteurs de points

*   **Auteur :** Claude (pour Studio Outlap)
*   **Statut :** En revue, version 3. Les remarques des relecteurs sont dans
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
    l'ensemble à 6 Mo (valeur par défaut, `async-storage/android/config.gradle`). Avec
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
    d'aperçu) et `npm run check` passe.

## Hors objectifs

*   **Nouvelles fonctionnalités** : aucune, en dehors de la protection D5. Pas de
    nouvel écran, pas de nouvelle règle, pas de changement de texte (8 langues reprises
    telles quelles ; seul « À propos » reçoit ses traductions, voir
    « Traductions » dans « Socle visuel commun »).
*   **Changement d'apparence** : couleurs, polices, formes et tailles restent celles de la
    TEST n°13.
*   **Google Play (étape 4)** : AAB, envoi vers Play, retrait de la mise à jour par GitHub
    et de `REQUEST_INSTALL_PACKAGES`. Jusque-là, le module de mise à jour est **laissé tel
    quel** (voir « Mise à jour GitHub »).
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
    *   **Option A — Protéger :** si la lecture échoue, l'app affiche « Tes données n'ont
        pas pu être lues. Rien n'a été effacé. » (8 langues) et **n'écrit plus rien**
        jusqu'au prochain démarrage. Les données restent intactes sur le téléphone. Si
        elles sont trop grosses, un correctif peut les récupérer.
    *   **Option B — Garder le comportement actuel** (démarrage vide, données écrasées à la
        première action). Risque accepté.
    *   **Recommandation : A.** C'est le seul changement de comportement, et il ne se voit
        qu'en cas de panne.
*   **D6 — Photos copiées dans chaque partie (nouveau).** Ce que tu verrais : rien
    aujourd'hui ; avec l'option C, l'app ne s'ouvrirait plus normalement après environ
    50 parties avec 4 joueurs en photo (≈ 25 parties à 8 joueurs).
    *   **Option A — Ne plus copier les photos, dans cette reconstruction (dernière
        tranche, annulable seule).** Une partie ne garde la photo d'un joueur que si
        celui-ci a été supprimé de la liste ; sinon elle affiche la photo de la liste
        (qui est de toute façon recopiée dans toutes ses parties à chaque modification
        aujourd'hui). Les anciennes données restent lisibles telles quelles et sont
        allégées à la première écriture. Écart à G2 : le format reste lisible par
        l'ancienne app, mais une ancienne app relisant des données allégées
        n'afficherait pas les photos dans ses parties (initiale à la place) : seul effet
        d'un retour arrière.
    *   **Option B — Le faire juste après, dans un changement séparé.** La reconstruction
        reste strictement « mêmes données » ; la limite est corrigée avant que la famille
        accumule des parties (la 1.0.2, publiée le 08/12/2026, est la seule version qu'elle peut avoir).
    *   **Option C — Ne rien faire pour l'instant.** La protection D5 évite la perte, mais
        l'app ne s'ouvrirait plus normalement une fois la limite atteinte.
    *   **Recommandation : B** (garde la reconstruction simple à vérifier, et corrige la
        limite avant la première version Google Play).
*   **D7 — Ordre d'arrivée chez la famille.** La mise en prod par GitHub est arrêtée :
    la famille ne recevra la reconstruction que par Google Play, dans la même version que
    le retrait de la mise à jour par GitHub (étape 4).
    *   **Option A — Accepter cet ordre**, en compensant par une période de TEST plus
        longue sur ton téléphone avant la première version Play.
    *   **Option B — Faire la première version Play avec l'ancien code**, puis la
        reconstruction dans une version Play suivante. Un seul changement à la fois pour
        la famille, mais l'étape 4 (retrait de la mise à jour) doit alors être faite deux
        fois : sur l'ancien code puis sur le nouveau.
    *   **Recommandation : A.**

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
│   (+ mise à jour GitHub inchangée jusqu'à l'étape 4)                 │
└────────────────────────────────────────────────────────────────────┘
```

**Règle d'imports**, vérifiée par la règle ESLint `import/no-restricted-paths` (fournie
avec la configuration Expo) et lancée par `npm run lint` et `npm run check` :

*   `packages/core` n'importe rien d'une app ;
*   `src/scoring/**` n'importe rien de `src/` en dehors de `src/scoring/` ;
*   le reste de `src/` n'importe de `src/scoring/` que `src/scoring/index.ts`.

Un test vérifie que la règle se déclenche bien (un fichier d'exemple interdit doit être
refusé).

**Ce que `src/scoring/` reçoit du jeu.** Tout passe par un seul fournisseur,
`ScoringProvider`, placé par l'app autour de ses écrans. Il reçoit, et rien d'autre :

| Reçu | Utilisé par | Pour Les 5 Rois |
|---|---|---|
| `rounds` (nombre de manches) | partie terminée, stats, Historique (« arrêtée manche n ») | 11 |
| `maxPlayers` (seuil de l'avertissement « plus de joueurs que la règle officielle ») | Nouvelle partie, panneau groupe | 7 (`MAXP`) |
| `Crown` (dessin de la couronne) | Historique, célébration, classement | couronne aux 5 couleurs |
| `badge(joueur)` (petit symbole sur l'avatar) | Avatar | symbole de sa couleur de carte |
| `defaultColor(i)` et `colorChoices` (couleurs proposées) | fiche joueur, ajout rapide | 5 couleurs de cartes + 5 couleurs |
| `resolveColor(jeton)` (jeton enregistré → couleur affichée, selon le thème) | Avatar, fiche joueur, graphique | jetons `'--s-heart'`… |
| `rain` (symboles et couleurs de la pluie) | célébration | ♠ ♣ ♦ ♥ ★ |
| `nav` (rappels : accueil, ouvrir une partie, Nouvelle partie avec une sélection, Joueurs, Groupe, Historique) | tous les écrans de `scoring/` | écrans de l'app |

`scoring/` contient ses propres textes (`scoring/strings.json`, déplacés de
`strings.json`) et garde lui-même son état d'écran (sélection et titre de « Nouvelle
partie », nombre de parties affichées dans l'Historique), en mémoire comme aujourd'hui.
Il lit et modifie les données par l'enregistrement de core (un seul objet, voir
« Enregistrement »), avec le type `ScoringData` qu'il définit ; l'app ajoute à ce type
ses propres champs (`celeb`).

Le panneau « Règles » n'est plus hébergé par le gestionnaire de panneaux de
`panels.tsx` : il appartient à l'app, qui l'ouvre elle-même. Avant de coder, la liste
ci-dessus est vérifiée fichier par fichier contre les imports actuels de
`History.tsx`, `Victory.tsx`, `panels.tsx`, `Players.tsx`, `Setup.tsx` (première tâche de
la tranche 3).

### Données enregistrées

Une seule clé AsyncStorage : `the-five-crowns.state.v1`, un objet JSON. TEST et PROD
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
| §14 À propos, bandeau TEST, mise à jour intégrée | `packages/core` |

L'écran de partie reste dans l'app : bandeau de manche, tableau (atout de chaque ligne)
et saisie par cartes sont propres aux 5 Rois. Il utilise les calculs de `scoring/`.

Règle de découpage : un fichier par écran ou par panneau, et un fichier par onglet pour
l'écran de partie ; un fichier par composant ou petite famille de composants dans core.

### Socle visuel commun (`packages/core`)

**Thème.** Un fournisseur de thème calcule les couleurs à partir du réglage (système /
clair / sombre). Les couleurs de base (fond, surfaces, texte, texte secondaire, traits,
vert, rouge) sont celles de la TEST n°13 (`src/ui/theme.ts`). Chaque app fournit sa
couleur principale (claire et sombre) et ses couleurs propres.
`packages/core/src/theme.ts` (son type `Theme`) est **gardé jusqu'à l'étape 4** parce
que `UpdateBanner` l'utilise ; « À propos » et le bandeau TEST passent au nouveau thème.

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
message de D5, dans les 8 langues.

**Navigation.** Selon D2 ; option A : `src/state/Nav.tsx` déplacé dans core et rendu
général (l'app donne la liste de ses écrans et de leurs parents, c'est-à-dire l'actuelle
table `BACK`).

**Enregistrement.** Un seul magasin de données dans core, construit sur
`packages/core/src/storage.ts`, qui possède **tout** l'objet enregistré : une seule
copie en mémoire, une seule fonction de modification, une seule file d'écriture (la
dernière écriture gagne). Core lit lui-même les 5 réglages communs ; l'app fournit la
lecture prudente du reste. Comportement de `src/state/AppState.tsx`, plus : « Mémoire
pleine » une seule fois si une écriture échoue, et la protection D5 (une lecture ratée
est distinguée de « rien d'enregistré »). Les 5 noms de réglages sont réservés à core.

**Mise à jour GitHub.** `update.ts`, `UpdateBanner.tsx` et `theme.ts` ne sont pas
modifiés jusqu'à l'étape 4. `UpdateBanner` reste monté par l'app sur l'accueil et dans
« À propos », comme aujourd'hui, avec son paramètre `theme` fourni par une petite
fonction de passage du nouveau thème à l'ancien format. L'étape 4 supprimera ces
fichiers, cette fonction et deux lignes de l'app.

**Dépendances.** Les modules natifs (polices, écran allumé, langue du téléphone, zones de
l'écran, dessins SVG, barre d'état, fond de fenêtre) restent déclarés dans le
`package.json` de chaque app (Android doit les intégrer à l'app) ; core les déclare
comme `peerDependencies`. `npm run doctor` (expo-doctor) le vérifie.

### Variantes TEST et PROD

`app.config.ts` ne change pas : identifiants, noms, icônes, permissions
(`REQUEST_INSTALL_PACKAGES`, `VIBRATE`), micro bloqué, architectures ARM.

### Vérifier le même comportement

1.  **Avant toute modification**, captures de référence de la TEST n°13 (commit
    `9a105ff`) dans la version web d'aperçu, avec un jeu de données fixe : chaque écran
    et chaque panneau, en clair et en sombre, en français, plus l'accueil et une partie
    en allemand et en « Très grande » taille.
2.  `FONCTIONNALITES.md` reçoit une colonne « vérifié après reconstruction » ; chaque
    ligne indique comment elle est vérifiée : test automatique, capture comparée, ou sur
    téléphone (photo, vibration, écran allumé, bouton retour).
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
| Données relues qui cachent autre chose (adresse, code) | Problème de sécurité | Contrôles des photos et couleurs conservés et testés |
| La famille reçoit reconstruction et passage à Play en même temps | Deux sources possibles pour un problème | D7 ; TEST plus longue |
| Pas de retour arrière en PROD | Une PROD fautive reste en place | Retour arrière Play (republier l'ancien code avec un numéro plus grand) prévu à l'étape 4 |
| Bibliothèque de test incompatible (D4) | Pas de test de parcours automatique | Vérifiée à l'installation ; option B sinon |

## Exigences non fonctionnelles

*   **Données et vie privée :** aucune donnée ne quitte le téléphone ; le seul accès
    réseau reste la vérification de mise à jour GitHub (supprimée à l'étape 4).
*   **Taille des données :** un test calcule la taille du JSON pour un jeu « grande
    famille » (8 joueurs, tous avec photo de 160 px, 500 parties terminées) et pour
    50 parties à 4 joueurs avec photos, et compare au seuil de 2 Mo ; le résultat est
    écrit dans le test et sert à décider D6. (Le stockage simulé des tests n'a pas de
    limite : on mesure la taille, pas le comportement du téléphone.)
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
*   **Après la fusion**, la poussée sur `develop` déclenche `build-test.yml`, qui fabrique
    la TEST suivante (même fonctionnement qu'aujourd'hui).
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

Écrit pour les recommandations : D1 A, D2 A, D3 A, D4 A, D5 A, D6 B, D7 A. Si le
propriétaire choisit autrement, ce plan est mis à jour avant de coder. Aucun code n'est
écrit dans ce document. « Repris de » : comportement et valeurs du fichier cité (commit
`9a105ff`) conservés, code réécrit proprement.

Chaque tranche est un commit. Après chaque tranche : `npm run check` vert et captures de
l'accueil et d'une partie dans la version web d'aperçu (G6). Tant qu'un ancien fichier
sert encore, il reste ; il est supprimé dans la tranche où plus rien ne l'utilise.

### Tranche 0 — Références

#### 0.1 Captures de référence, `test/fixtures/state-ref.json`, `test/fixtures/strings-ref.json` (Créer)

*   Captures de la TEST n°13 (voir « Vérifier le même comportement ») rangées hors du
    dépôt (artefact de la PR) ; état complet écrit par le code actuel (tous les champs,
    une partie en cours avec détail des cartes, une photo, des couleurs libres) ; copie
    figée de `strings.json` + `extra.json`.

### Tranche 1 — Thème, traductions et enregistrement dans `packages/core`

#### 1.1 `packages/core/src/theme/palette.ts`, `color.ts`, `fonts.ts`, `ThemeProvider.tsx` (Créer)

*   Couleurs de base et échelles de texte (repris de `src/ui/theme.ts`), type de ce que
    fournit l'app, outils de couleur (repris de `src/logic/colors.ts` et
    `src/ui/theme.ts`), polices, fournisseur de thème (suit le thème du téléphone, règle
    le fond de fenêtre et la barre d'état comme `src/App.tsx`), petite fonction de
    passage à l'ancien type `Theme` pour `UpdateBanner`.

#### 1.2 `packages/core/src/i18n/engine.ts`, `I18nProvider.tsx`, `strings.json` (Créer)

*   Moteur repris de `src/i18n/index.ts`, capable de fusionner plusieurs dictionnaires.
    Clés déplacées depuis `strings.json` : `back`, `cancel`, `save`, `close`, `ok`,
    `validate`, `confirmdel`, `set.title`, `set.theme`, `set.lang`, `set.size`,
    `set.comfort`, `set.awake`, `set.awake.hint`, `set.vib`, `set.vib.hint`,
    `set.unsupported`, `set.about`, `theme.*`, `size.*`, `save.full` ; clés nouvelles
    `about.*` et `data.unreadable` (D5), en 8 langues.

#### 1.3 `packages/core/src/store/createStore.tsx`, `settings.ts` (Créer) ; `packages/core/src/storage.ts` (Modifier)

*   Magasin unique décrit en « Enregistrement », protection D5 comprise. `storage.ts`
    reçoit une lecture qui distingue « rien d'enregistré » (`null`) d'une erreur ; les
    deux fonctions existantes restent.

#### 1.4 App : `src/App.tsx`, `src/state/AppState.tsx` (Modifier) ; `src/i18n/game-strings.json` (Créer) ; `src/ui/theme.ts`, `src/i18n/index.ts`, `strings.json`, `extra.json` (Supprimer)

*   L'app utilise le thème, les traductions et l'enregistrement de core ;
    `AppState.tsx` ne garde que ce que core ne fait pas encore (messages, vibration).

#### 1.5 Tests : `packages/core/test/color.test.ts`, `i18n.test.ts`, `store.test.ts` (Créer) ; `test/i18n.test.ts`, `test/persist.test.ts` (Porter) ; `test/compat.test.ts`, `test/strings.test.ts` (Créer)

*   `store.test.ts` : ordre des écritures, « Mémoire pleine » une seule fois, lecture
    ratée → aucune écriture, réglages relus et réécrits sans toucher aux autres champs.
    `compat.test.ts` : `state-ref.json` relu puis réécrit à l'identique. `strings.test.ts`
    : union des dictionnaires = copie figée + clés nouvelles listées.

### Tranche 2 — Composants, navigation et réglages dans `packages/core`

#### 2.1 `packages/core/src/ui/` (Créer) : `Txt.tsx`, `Btn.tsx`, `IconBtn.tsx`, `ConfirmBtn.tsx`, `Card.tsx`, `Tag.tsx`, `TopBar.tsx`, `rows.tsx`, `Seg.tsx`, `StatGrid.tsx`, `text.tsx`, `form.tsx`, `ColorPicker.tsx`, `Screen.tsx`, `Panel.tsx`, `Toast.tsx`

*   Repris de `src/ui/kit.tsx`, `form.tsx`, `layout.tsx` (sauf `Avatar`, `AvatarRow`,
    `Crown`, `SuitIcon`). La puce reçoit un élément à afficher devant le nom.

#### 2.2 `src/scoring/Avatar.tsx`, `src/game/Crown.tsx`, `src/game/SuitIcon.tsx` (Créer)

*   Sortis de `kit.tsx` dans cette tranche, pour que `kit.tsx` puisse être supprimé.

#### 2.3 `packages/core/src/nav/createNav.tsx`, `packages/core/src/settings/SettingsScreens.tsx`, `packages/core/src/device.ts`, `packages/core/src/AppShell.tsx` (Créer)

*   Navigation reprise de `src/state/Nav.tsx` et du bouton retour de `src/App.tsx` ;
    écrans Réglages repris de `src/screens/Settings.tsx` (l'app peut ajouter des lignes
    à « Confort ») ; vibration, écran allumé, « moins d'animations » ; racine commune
    (zones de l'écran, chargement, thème, traductions, messages, bandeau TEST).

#### 2.4 `packages/core/src/AboutScreen.tsx`, `TestBanner.tsx`, `index.ts`, `package.json` (Modifier)

*   Nouveau thème et traductions pour « À propos » et le bandeau TEST ; exports ;
    `peerDependencies`. `update.ts`, `UpdateBanner.tsx`, `theme.ts`, `variant.ts`,
    `version.ts` non modifiés.

#### 2.5 App : écrans actuels basculés sur core ; `src/ui/kit.tsx`, `form.tsx`, `layout.tsx`, `src/state/Nav.tsx`, `src/screens/Settings.tsx` (Supprimer)

#### 2.6 Tests : `packages/core/test/nav.test.ts` (Créer)

### Tranche 3 — `src/scoring/`

#### 3.1 Vérification des dépendances (première tâche)

*   Liste « Ce que `src/scoring/` reçoit » comparée aux imports actuels de chaque fichier
    déplacé ; tout écart est ajouté au tableau du document avant de coder.

#### 3.2 `src/scoring/types.ts`, `game.ts`, `stats.ts`, `actions.ts`, `persist.ts`, `ScoringProvider.tsx`, `strings.json`, `index.ts` (Créer)

*   Repris de `src/logic/types.ts`, `game.ts`, `actions.ts`, `persist.ts` (partie
    données) ; fournisseur décrit en « Ce que `src/scoring/` reçoit » ; textes déplacés.
    L'enregistrement d'une manche reçoit des scores et un détail déjà validés par le jeu.

#### 3.3 `src/scoring/PlayerPanel.tsx`, `CropPanel.tsx`, `GroupPanel.tsx`, `Players.tsx`, `GroupScreen.tsx`, `History.tsx`, `Setup.tsx`, `Victory.tsx` (Créer)

*   Repris de `src/screens/panels.tsx`, `Players.tsx`, `History.tsx`, `Setup.tsx`,
    `Victory.tsx`. Les écrans de l'app pointent vers ces nouveaux écrans dans cette
    tranche ; les anciens fichiers sont supprimés dans la même tranche.

#### 3.4 `eslint.config.js` (Modifier) ; `test/layers.test.ts` (Créer)

*   Règle `import/no-restricted-paths` ; test qui vérifie qu'un import interdit est refusé.

#### 3.5 Tests : `test/game.test.ts`, `test/actions.test.ts` (Porter)

### Tranche 4 — Le jeu des 5 Rois

#### 4.1 `src/game/rules.ts`, `src/game/entry.ts`, `src/game/colors.ts` (Créer)

*   Repris de `src/logic/rules.ts`, `sheet.ts`, `colors.ts`.

#### 4.2 `src/screens/Home.tsx`, `Rules.tsx`, `ScoreEntry.tsx`, `src/screens/game/GameScreen.tsx`, `GameHeader.tsx`, `RoundBanner.tsx`, `RankTab.tsx`, `TableTab.tsx`, `StatsTab.tsx` (Créer, remplacent les fichiers du même rôle)

*   Repris de `Home.tsx`, `Rules.tsx`, `Sheet.tsx`, `Game.tsx`.

#### 4.3 `src/App.tsx`, `src/nav.ts`, `src/store.ts` (Réécrire)

*   Liste des écrans et parents (table `BACK`), magasin (clé
    `the-five-crowns.state.v1`), racine : `AppShell` + `ScoringProvider` + écrans +
    `UpdateBanner`.

#### 4.4 Anciens fichiers restants (Supprimer)

*   `src/logic/*`, `src/state/*`, `src/screens/common.ts`, `Game.tsx`, `Sheet.tsx`.

#### 4.5 Tests : `test/rules.test.ts`, `test/entry.test.ts` (ex-`sheet.test.ts`) (Porter) ; `test/size.test.ts`, `test/flow.test.tsx` (Créer)

### Tranche 5 — Modèle d'app et documentation

#### 5.1 `templates/app/` (Remplir)

*   `app.config.ts` (deux variantes), `package.json`, `index.ts`, `tsconfig.json`,
    `src/App.tsx` (`AppShell`, un écran d'accueil, Réglages, À propos),
    `test/app-config.test.ts`, `README.md` (comment copier et quoi changer).

#### 5.2 `package.json` racine, `scripts/typecheck.mjs` (Modifier / Créer)

*   `templates/*` ajouté aux `workspaces` (le modèle est installé et testé) ;
    `typecheck` remplacé par un script qui vérifie automatiquement `packages/*`,
    `apps/*/*` et `templates/*` ; `@testing-library/react-native` en
    `devDependencies` (D4). `scripts/list-apps.mjs` inchangé (le modèle n'est jamais
    construit ni publié).

#### 5.3 `apps/game/the-five-crowns/FONCTIONNALITES.md` (Modifier)

*   Colonne « vérifié après reconstruction » et type de vérification par ligne.

### Plan de vérification

*   **Par tranche :** `npm run check` ; captures web de l'accueil et d'une partie.
*   **À la fin :** captures complètes comparées aux références ; les 7 tests portés avec
    leurs valeurs inchangées ; nouveaux tests (`compat`, `strings`, `store`, `nav`,
    `layers`, `size`, `flow`) ; `npm run doctor`.
*   **Revue automatique de la PR** (code-review et security-guidance) ; correction de ce
    qui est important.
*   **Après la fusion :** build TEST par `build-test.yml` ; le propriétaire déroule les
    parcours 1 à 3 ; liste des changements et des risques par rapport à la 1.0.2.

--------------------------------------------------------------------------------

<!-- Provenance: Indicates initial structural drafting via EGM. -->

*Drafted with EGM*
