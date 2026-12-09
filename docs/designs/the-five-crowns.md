# Les 5 Rois — reconstruction et base commune des compteurs de points

*   **Auteur :** Claude (pour Studio Outlap)
*   **Statut :** En revue (version 2, après l'étape 5 de la revue egm)
*   **Date :** 2026-12-09
*   **Référence fonctionnelle :** Les 5 Rois TEST n°13 (commit `9a105ff`), testée sur
    téléphone le 09/12/2026 ; inventaire détaillé dans
    [`apps/game/the-five-crowns/FONCTIONNALITES.md`](../../apps/game/the-five-crowns/FONCTIONNALITES.md).
*   **Rapports de revue :** [`reviews/the-five-crowns/`](reviews/the-five-crowns/).

--------------------------------------------------------------------------------

## Vue d'ensemble

Les 5 Rois est un compteur de points pour le jeu de cartes « Five Crowns » (11 manches,
un atout qui change à chaque manche, le plus petit total gagne). L'app actuelle est la
traduction, écran par écran, d'une page HTML (la « v71 ») en React Native. Elle marche
(TEST n°13 validée sur téléphone), mais son code n'a pas été pensé pour servir de modèle :
composants visuels, navigation, enregistrement et traductions vivent tous dans l'app, et
`packages/core` contient un thème que personne n'utilise.

Ce document décrit la **reconstruction complète** de l'app, avec :

1.  exactement les **mêmes règles du jeu**, les **mêmes écrans** et les **mêmes données
    enregistrées** que la TEST n°13 (un téléphone qui a des parties les garde) ;
2.  un **socle visuel commun** dans `packages/core` (thème, composants, réglages,
    navigation, enregistrement, traductions) que toutes les prochaines apps réutiliseront ;
3.  une séparation nette, **dans l'app**, entre ce qui est propre au jeu des 5 Rois
    (cartes, atouts, saisie par cartes) et ce qui servira à tous les compteurs de points
    (joueurs, groupes, parties, totaux, classement, historique, statistiques) ;
4.  un **modèle d'app** (`templates/app/`) rempli, qui prouve que le socle suffit pour
    démarrer une nouvelle app.

## Le problème

*   **Rien n'est réutilisable aujourd'hui.** Le prochain compteur de points devrait
    recopier environ 3 000 lignes d'interface (boutons, panneaux, fiche joueur avec photo,
    réglages…) ou repartir de rien. Deux copies divergent vite, et une correction faite
    dans l'une n'arrive jamais dans l'autre.
*   **Le code porte les traces de sa traduction depuis le HTML** : noms de variables
    hérités (`pal`, `tr`, `ui.sel`, `histN`), écran « À propos » de `core` en français
    seulement alors que l'app parle 8 langues, deux thèmes concurrents (`core/theme.ts`
    inutilisé et `ui/theme.ts` de l'app), fonctions d'enregistrement de `core/storage.ts`
    que l'app n'utilise pas.
*   **Gros fichiers** : `Game.tsx` (842 lignes), `kit.tsx` (743), `panels.tsx` (611).
    Une modification touche souvent un fichier qui mélange plusieurs écrans.
*   **Le modèle `templates/app/` est vide** : il attend une app de référence propre.

## Objectifs

*   **G1 — Parité fonctionnelle :** chaque ligne de `FONCTIONNALITES.md` existe dans la
    nouvelle app et se comporte comme dans la TEST n°13, y compris la décision du
    propriétaire « pas de message après l'enregistrement d'une manche » et le bouton
    retour qui ramène toujours au même écran parent.
*   **G2 — Données conservées :** même clé d'enregistrement
    (`the-five-crowns.state.v1`) et même format JSON, champ par champ. Ouvrir la nouvelle
    version sur un téléphone qui a la TEST n°13 ou la 1.0.2 affiche les mêmes joueurs,
    groupes, parties et réglages, sans action de l'utilisateur. Vérifié par un test qui
    relit un fichier de données écrit par l'ancienne version.
*   **G3 — Socle commun prouvé par le modèle :** `templates/app/` contient une app
    minimale (configuration TEST/PROD, un écran d'accueil) qui démarre avec thème
    clair/sombre/système, textes communs en 8 langues, taille du texte, « À propos »,
    bandeau TEST, bouton retour Android et enregistrement automatique, **sans recopier
    aucun composant**. Le dossier de l'app Les 5 Rois ne contient plus aucun composant
    générique (bouton, carte, panneau, champ…).
*   **G4 — Qualité :** `npm run check` passe ; les 7 fichiers de tests actuels sont
    portés **sans changer les résultats attendus** ; un test de parcours vérifie « créer
    des joueurs → lancer une partie → saisir une manche → voir le classement ».
*   **G5 — Build TEST intact :** `build-test.yml` continue de fabriquer la variante TEST
    sans modification (même commande, même APK, taille à ±5 % de la TEST n°13).
*   **G6 — Chaque étape laisse une app qui marche :** la reconstruction est faite en
    tranches ; après chaque tranche (un commit), l'app démarre et `npm run check` passe.

## Hors objectifs

*   **Nouvelles fonctionnalités** : aucune. Pas de nouvel écran, pas de nouvelle règle,
    pas de changement de texte (les 8 langues sont reprises telles quelles ; seul l'écran
    « À propos » reçoit ses traductions, voir « Traductions »).
*   **Changement d'apparence** : couleurs, polices Fredoka / DM Sans, formes et tailles
    restent ceux de la TEST n°13. La reconstruction change le code, pas ce que voit la
    famille.
*   **Google Play** : AAB, envoi vers Play, retrait du module de mise à jour et de
    `REQUEST_INSTALL_PACKAGES` (étape 4, préparée séparément). Le module de mise à jour
    GitHub (`update.ts`, `UpdateBanner.tsx`) est **laissé tel quel**, sans traduction ni
    nouveau thème (CLAUDE.md §5 : ne pas l'étendre).
*   **Module partagé `packages/scoring`** : pas maintenant (voir D1). La logique commune
    aux compteurs est rangée dans l'app de façon à pouvoir être déplacée d'un bloc.
*   **Rendre configurable pour un deuxième compteur** (règles « le plus haut total gagne »,
    équipes, distributeur fixe…) : rien n'est paramétré tant qu'un deuxième compteur n'en
    a pas besoin.
*   **Changer la façon d'enregistrer** (photos en double dans chaque partie, objet unique
    réécrit à chaque action) : limite connue, documentée en « Améliorations futures » ;
    cette reconstruction mesure seulement la taille atteinte (voir Exigences).
*   **iPhone, web** : Android uniquement ; le web ne sert qu'aux captures de vérification.

## Décisions du propriétaire

Recommandation de l'auteur pour chaque point ; le propriétaire choisit.

*   **D1 — Où ranger la logique commune des compteurs de points** (joueurs, groupes,
    parties, totaux, classement, statistiques, fiche joueur, écrans Joueurs / Groupe /
    Historique / Nouvelle partie, célébration) ?
    *   **Option A (recommandée) — Dans l'app, dans un dossier `src/scoring/` organisé
        comme un module :** une seule porte d'entrée (`src/scoring/index.ts`), aucun
        import vers le reste de l'app, vérifié par une règle ESLint. Respecte la règle de
        CLAUDE.md (« un module partagé seulement quand deux apps en ont besoin »). Le jour
        du deuxième compteur, le dossier devient `packages/scoring` par un déplacement de
        fichiers et un `package.json`, et c'est le deuxième compteur qui dira ce qu'il
        faut rendre configurable. Inconvénient : quelques heures de travail à ce moment-là.
    *   **Option B — `packages/scoring` dès maintenant.** Le deuxième compteur l'utilise
        directement. Inconvénient : il faut deviner aujourd'hui ce qui sera commun et
        rendre configurables des choses que Les 5 Rois seule utilise ; contredit la règle
        actuelle de CLAUDE.md. Échoue si le deuxième compteur a un modèle très différent
        (équipes, score qui monte).
*   **D2 — Navigation entre les écrans.**
    *   **Option A (recommandée) — Navigation maison, déplacée dans `packages/core` :**
        un écran à la fois, une table « écran → écran parent » pour ← et pour le bouton
        retour d'Android. C'est le fonctionnement de la TEST n°13 (87 lignes aujourd'hui),
        sans dépendance ajoutée. Pas d'animation de transition entre les écrans.
    *   **Option B — Bibliothèque de navigation (`@react-navigation/native-stack`) :**
        transitions animées natives. Ajoute 3 dépendances (poids de l'APK) et une couche à
        maintenir à chaque mise à jour d'Expo ; il faut forcer le retour vers le parent
        fixe pour garder le comportement actuel.
*   **D3 — Polices et couleurs communes.** Le socle reprend l'identité des 5 Rois
    (Fredoka pour les titres, DM Sans pour le texte, fonds gris-bleu) comme **style par
    défaut de toute la collection** ; chaque app choisit sa couleur d'accent et ses
    couleurs propres. Une app pourra changer de polices plus tard par un champ facultatif,
    ajouté seulement le jour où une app le demande. (Recommandé ; l'autre choix est que
    chaque app choisisse ses polices dès maintenant.)
*   **D4 — Outil de test des écrans.** Ajouter `@testing-library/react-native` (sert
    uniquement aux tests automatiques, rien dans l'APK) pour le test de parcours de G4.
    (Recommandé ; sans lui, les écrans ne sont vérifiés qu'à la main et par captures.)

## Parcours principaux (CUJ)

### CUJ 1 : Mise à jour sans perte de données

*   **Étant donné** un téléphone avec Les 5 Rois TEST n°13 (ou PROD 1.0.2), 5 joueurs
    dont un avec photo, 2 groupes, 3 parties terminées, 1 partie en cours à la manche 6,
    thème sombre, langue allemande, texte « Grande ».
*   **Quand** la nouvelle version est installée par-dessus, puis ouverte.
*   **Alors** l'accueil montre la partie en cours (manche 6 sur 11, même meneur, même
    atout), « Parties terminées 3 », « Liste des joueurs 5 » ; thème sombre, allemand et
    grande taille sont actifs ; la photo s'affiche ; les statistiques d'un groupe sont
    identiques à celles d'avant.

### CUJ 2 : Une partie complète

*   **Étant donné** une app vide.
*   **Quand** l'utilisateur ajoute 3 joueurs depuis « Nouvelle partie », change l'ordre
    avec ↑, lance la partie, saisit 11 manches (une en touchant les cartes 5, 5, Roi et
    joker, une en tapant « 37 », une avec un score impossible), corrige la manche 4 depuis
    la saisie de la manche 5, puis enregistre la 11e manche.
*   **Alors** chaque manche n'est acceptée que si tous les scores sont saisis et qu'au
    moins un joueur est à 0 ; le score impossible est refusé avec « le plus proche » ; la
    célébration s'affiche (podium, couronne, pluie de symboles, vibration si activée) ;
    la partie apparaît dans « Parties terminées » avec le bon gagnant et le bon score ;
    « Revanche » crée une partie avec les mêmes joueurs et le même titre.

### CUJ 3 : Gérer les joueurs et les groupes

*   **Étant donné** 4 joueurs et 2 parties terminées jouées par les 4.
*   **Quand** l'utilisateur crée un groupe de ces 4 joueurs, ouvre sa fiche, change la
    photo et la couleur d'un joueur (couleur libre), puis supprime un autre joueur
    (confirmation en 2 temps).
*   **Alors** la fiche groupe montre les statistiques par joueur ; le nouveau nom, la
    photo et la couleur apparaissent aussi dans les parties passées ; la couleur libre
    apparaît dans « Couleurs récentes » ; le joueur supprimé disparaît de la liste et du
    groupe, et le groupe, réduit à 3 joueurs, reste.

### CUJ 4 : Une nouvelle app part du modèle

*   **Étant donné** `templates/app/` copié vers `apps/<type>/<nom-app>`.
*   **Quand** le développeur change le nom, l'identifiant, l'accent et le texte de
    l'écran d'accueil.
*   **Alors** l'app démarre avec tout ce que liste G3, sans recopier de composant, et
    `npm run check` passe.

## Plan technique (architecture)

### Trois couches

```text
┌────────────────────────────────────────────────────────────────────┐
│ apps/game/the-five-crowns/src  (hors de scoring/ : propre au jeu)    │
│   règles (atouts, valeurs, scores possibles), saisie par cartes,     │
│   écran de partie (bandeau de manche, onglets), accueil, Règles et   │
│   cartes, couronne et symboles, textes du jeu                        │
└──────────────▲─────────────────────────────────────────────────────┘
               │ importe (par scoring/index.ts uniquement)
┌──────────────┴─────────────────────────────────────────────────────┐
│ apps/game/the-five-crowns/src/scoring  (commun aux compteurs, D1)    │
│   données (joueurs, groupes, parties), totaux, classement, stats,    │
│   lecture prudente des données, avatar, fiche joueur, groupe,        │
│   Joueurs, Groupe, Historique, Nouvelle partie, célébration          │
└──────────────▲─────────────────────────────────────────────────────┘
               │ importe
┌──────────────┴─────────────────────────────────────────────────────┐
│ packages/core  (commun à TOUTES les apps, sans logique métier)       │
│   thème, composants, navigation, enregistrement, traductions,        │
│   réglages communs, À propos, bandeau TEST, vibration, écran allumé  │
│   (+ update.ts / UpdateBanner.tsx inchangés jusqu'à Google Play)     │
└────────────────────────────────────────────────────────────────────┘
```

Règle d'imports, vérifiée par ESLint (`no-restricted-imports`, donc par `npm run lint`
et `npm run check`) :

*   `packages/core` n'importe rien d'une app ;
*   `src/scoring/**` n'importe que `@studio-outlap/core`, React, React Native, Expo et
    d'autres fichiers de `src/scoring/` ;
*   le reste de l'app importe `src/scoring` uniquement par `src/scoring/index.ts`.

Ce que `scoring/` reçoit du jeu, sans contexte ni objet de configuration, par de simples
paramètres de composant ou de fonction : le nombre de manches (11) et le seuil
d'avertissement (7 joueurs) pour les fonctions qui en ont besoin, le petit symbole affiché
sur l'avatar, les symboles et couleurs de la pluie de la célébration, la liste des
couleurs proposées aux joueurs. « Le plus petit total gagne » et « le distributeur
tourne » ne sont **pas** paramétrés (une seule valeur existe aujourd'hui).

### Données enregistrées (inchangées)

Une seule clé AsyncStorage : `the-five-crowns.state.v1`, un objet JSON. TEST et PROD
sont deux apps Android distinctes : leurs données sont séparées par Android. Le format
est celui de la TEST n°13, champ par champ :

| Champ | Contenu |
|---|---|
| `roster`, `games`, `groups` | Joueurs, parties (en cours et terminées), groupes |
| `activeId` | Partie ouverte |
| `n` | Compteur pour fabriquer les identifiants (`r<n>`, `g<n>`, `q<n>`) |
| `recent` | 10 dernières couleurs libres (`#rrggbb`) |
| `theme`, `lang`, `fs`, `awake`, `vib` | Réglages communs à toutes les apps |
| `celeb` | Réglage « animation de victoire », propre aux compteurs |

Formes exactes de `Player`, `Game`, `Group` : celles de
`apps/game/the-five-crowns/src/logic/types.ts` (commit `9a105ff`), recopiées sans
changement dans `src/scoring/types.ts`. Les couleurs gardent leurs valeurs actuelles,
y compris les jetons au format `'--s-heart'`, `'--x-pink'` : ce sont des identifiants
enregistrés, utilisés tels quels par le nouveau code (aucune conversion).

La lecture reste « prudente » (comportement de `logic/persist.ts`) : un champ abîmé est
ignoré ou remplacé par sa valeur par défaut ; une photo n'est acceptée que si c'est une
image JPEG/PNG/WebP encodée, une couleur que si c'est un jeton ou `#rrggbb`.

**Qui lit quoi :** l'enregistrement commun de `packages/core` possède l'objet entier. Il
lit et écrit lui-même les 5 réglages communs (`theme`, `lang`, `fs`, `awake`, `vib`) ;
l'app fournit seulement la fonction qui lit prudemment le reste (`roster`, `games`,
`groups`, `activeId`, `n`, `recent`, `celeb`). Les deux parts sont écrites ensemble, en
une seule écriture, dans la même clé. Conséquence : une app ne peut pas utiliser ces 5
noms pour autre chose (noms réservés, écrits dans le code de core).

### Règles de jeu et de calcul (inchangées)

Les règles sont celles de `FONCTIONNALITES.md` §1 (calcul), §9 (saisie d'une manche) et
§5–§8 (joueurs, groupes, partie), dont le code de référence est
`src/logic/rules.ts`, `src/logic/sheet.ts`, `src/logic/game.ts` et
`src/logic/actions.ts` au commit `9a105ff`. Les points qui décident d'une partie :

*   11 manches ; manche `r` (0 à 10) : `r + 3` cartes, atout 3 → Roi.
*   Valeurs : 3–10, Valet 11, Dame 12, Roi 13, atout 20, joker 50 ; stock de 10
    exemplaires par valeur et 6 jokers.
*   Un score n'est accepté que s'il est réellement possible avec les cartes de la manche
    (sinon refus avec « le plus proche ») ; une manche n'est valide que si tous les
    scores sont saisis et qu'au moins un joueur est à 0.
*   Le plus petit total gagne ; ex æquo possibles ; le distributeur tourne à chaque manche.

Ces règles sont protégées par les tests actuels (`rules.test.ts`, `sheet.test.ts`,
`game.test.ts`, `actions.test.ts`), portés avec leurs valeurs attendues inchangées.

### Écrans

Contenu de chaque écran : `FONCTIONNALITES.md` §2 à §11, sans changement. Répartition :

| Écran / panneau | Où |
|---|---|
| Accueil, Règles et cartes (écran et panneau 📖) | app |
| Partie : en-tête, menu ⋯, bandeau de manche, onglets Classement / Tableau / Stats, boutons bas | app (découpé en fichiers d'au plus ~250 lignes) |
| Saisie d'une manche (touches cartes) | app |
| Parties terminées, Joueurs et groupes, fiche groupe, Nouvelle partie | `scoring/` |
| Fiche joueur (photo, recadrage, couleurs, stats), panneau groupe | `scoring/` |
| Célébration de victoire | `scoring/` |
| Réglages (Thème, Langue, Taille, Confort, À propos) | `packages/core` ; la ligne « Animation de victoire » est ajoutée par l'app |

L'écran de partie reste dans l'app : son bandeau de manche, son tableau (atout de chaque
ligne) et sa saisie par cartes sont propres aux 5 Rois. Il utilise les calculs de
`scoring/` (totaux, classement, statistiques). Si un deuxième compteur a besoin d'un écran
de partie, c'est à ce moment qu'on extraira la partie commune.

### Socle visuel commun (`packages/core`)

**Thème.** Un fournisseur de thème calcule la palette à partir du réglage (système /
clair / sombre). Les couleurs de base (fond, surfaces, texte, texte secondaire, traits,
vert « bon », rouge « mauvais ») sont celles de la TEST n°13 (`src/ui/theme.ts`,
`LIGHT` et `DARK`). Chaque app fournit son accent (clair et sombre) et ses couleurs
propres (pour Les 5 Rois : les 5 couleurs de cartes et 5 couleurs supplémentaires).
`core/theme.ts`, jamais utilisé, est supprimé.

**Typographie.** Fredoka (titres) et DM Sans (texte), chargées par le socle ; tailles
multipliées par le réglage « Taille du texte » ; zoom du téléphone limité à ×1,4 ;
chiffres à chasse fixe pour les scores. Valeurs : celles de la TEST n°13.

**Composants communs.** Ceux de `src/ui/kit.tsx`, `form.tsx` et `layout.tsx`, mêmes
rendus et mêmes libellés pour le lecteur d'écran : texte, bouton (plein, discret, petit,
danger, désactivé), bouton rond à symbole, bouton de suppression en 2 temps (nouveau
composant, qui remplace 3 copies du même comportement), carte, étiquette, titre de
section, barre de titre avec ←, lignes de liste, onglets, grille de chiffres, notes,
champ de saisie, puce, curseur, sélecteur de couleur libre, écran défilant avec barre
d'actions en bas, panneau qui monte du bas, message temporaire (toast). L'avatar et la
couronne ne sont **pas** dans core (propres aux compteurs et au jeu).

**Interactions communes.** Bouton retour d'Android : ferme le panneau ouvert, sinon va à
l'écran parent, sinon quitte l'app. Vibration légère si le réglage est actif. Écran
maintenu allumé pendant une partie si le réglage est actif. Animations coupées si le
téléphone demande moins d'animations. Tous les boutons ont un libellé traduit.

**Traductions.** Un moteur commun (texte, pluriels des 8 langues, date courte) et deux
dictionnaires : textes communs dans `packages/core`, textes du jeu et des compteurs dans
l'app. Les textes actuels sont **déplacés, pas réécrits** : un test compare, pour chaque
langue et chaque clé, l'ancien texte (copie figée de `strings.json` et `extra.json`) et
le nouveau. Seul ajout : l'écran « À propos » de core, aujourd'hui en français
seulement, reçoit ses phrases dans les 8 langues (il doit suivre la langue choisie). Sa
phrase sur la vérification des mises à jour, qui disparaîtra avec Google Play, est
laissée telle quelle en français.

**Navigation.** Selon D2. Option A : la navigation de `src/state/Nav.tsx` déplacée dans
core et rendue générique (liste des écrans et table des parents fournies par l'app) ;
l'état gardé entre les écrans (sélection de « Nouvelle partie », onglet de la partie,
nombre de parties affichées) reste dans l'app.

**Enregistrement.** Construit sur `core/storage.ts` (`loadJSON` / `saveJSON`, déjà là) :
chargement une fois au démarrage (écran de la couleur du fond en attendant),
modifications sous forme de fonctions pures, écritures dans l'ordre (la dernière gagne),
« Mémoire pleine » affiché une seule fois si une écriture échoue. Comportement de
`src/state/AppState.tsx` aujourd'hui.

**Mise à jour GitHub.** `update.ts` et `UpdateBanner.tsx` ne sont pas modifiés.
`UpdateBanner` reste monté **par l'app** sur l'écran d'accueil, comme aujourd'hui, avec
son ancien paramètre `theme`. L'étape 4 le supprimera en enlevant une ligne de l'app et
les deux fichiers.

### Variantes TEST et PROD

`app.config.ts` ne change pas : identifiants, noms, icônes, permissions
(`REQUEST_INSTALL_PACKAGES`, `VIBRATE`), micro bloqué, architectures ARM.

## Alternatives envisagées

### Alternative A : retoucher le code actuel au lieu de le reconstruire

*   **Avantages :** moins de risque de régression.
*   **Inconvénients :** garde les noms et la structure hérités du HTML ; le découpage en
    couches demande de toute façon de toucher presque chaque fichier.
*   **Raison du rejet :** rejeté par le propriétaire (demande explicite d'une
    reconstruction complète). Le risque est réduit par la livraison en tranches (G6), le
    portage des tests et la comparaison écran par écran.

### Alternative B : tout reconstruire d'un bloc, puis supprimer l'ancien code

*   **Avantages :** pas de période où ancien et nouveau code cohabitent.
*   **Inconvénients :** l'app ne remarche qu'à la toute fin ; une régression ne peut pas
    être rattachée à une étape.
*   **Raison du rejet :** rejeté par l'auteur après la revue (étape 5) : remplacement par
    tranches, chacune laissant une app qui marche (G6).

### Alternative C : changer aussi l'apparence

*   **Raison du rejet :** rejeté par l'auteur : la parité visuelle est le moyen principal
    de vérifier la reconstruction ; la famille verrait un changement en même temps que le
    passage à Google Play.

### Alternative D : nouveau format de données avec migration, ou nouveaux noms internes des couleurs

*   **Raison du rejet :** rejeté par l'auteur et demandé par le propriétaire (« mêmes
    données ») : une migration ou une conversion à chaque lecture est un risque de perte
    de données sans bénéfice visible.

### Alternative E : bibliothèque de composants (React Native Paper, Tamagui…)

*   **Raison du rejet :** rejeté par l'auteur : style très différent à reconfigurer
    composant par composant, dépendance lourde à suivre à chaque SDK Expo ; les
    composants nécessaires existent déjà et sont simples.

--------------------------------------------------------------------------------

## Exigences non fonctionnelles

*   **Données et vie privée :** aucune donnée ne quitte le téléphone ; le seul accès
    réseau reste la vérification de mise à jour GitHub, inchangée (supprimée à
    l'étape 4). Contrôle des photos et couleurs relues conservé.
*   **Taille des données :** un jeu de test « grande famille » (500 parties terminées,
    8 joueurs dont 8 avec photo de 160 px) mesure la taille du JSON et le temps de
    lecture et d'écriture ; les valeurs sont notées dans le test, pour savoir à quelle
    distance on est de la limite d'AsyncStorage sur Android. Aucun changement de
    comportement dans cette reconstruction.
*   **Performance :** pas de démarrage plus lent que la TEST n°13 ; scores possibles
    calculés une fois par manche ; historique affiché par paquets de 60.
*   **Taille de l'APK :** à ±5 % de la TEST n°13 (≈ 36 Mo).
*   **Déploiement et retour arrière :** une PR vers `develop` (un commit par tranche, donc
    chaque tranche annulable seule), puis build TEST normal après la fusion. En cas de
    problème, `git revert` sur `develop` : le build TEST suivant reprend l'ancienne app,
    et les données restent lisibles puisque leur format n'a pas changé.

--------------------------------------------------------------------------------

### Ressources

*   [`CLAUDE.md`](../../CLAUDE.md) : règles de la collection (sections 2 à 5, 8).
*   [`FONCTIONNALITES.md`](../../apps/game/the-five-crowns/FONCTIONNALITES.md) : parité.
*   Code de la TEST n°13 : commit `9a105ff`.

### Améliorations futures

*   **Photos en double et enregistrement d'un bloc :** chaque partie garde une copie de
    la photo de ses joueurs, et tout l'objet est réécrit à chaque action. Si le test de
    taille montre qu'on approche de la limite, ranger les photos à part (une clé par
    joueur) ; cela demandera une migration, à concevoir à ce moment-là.
*   **`packages/scoring`** quand un deuxième compteur arrive (déplacement de `src/scoring/`).
*   Sauvegarde / restauration des données vers un fichier (changement de téléphone).

--------------------------------------------------------------------------------

## Plan d'implémentation détaillé (Detailed Implementation Plan)

Écrit pour les recommandations D1 = A, D2 = A, D3 = polices communes, D4 = oui. Si le
propriétaire choisit autrement, ce plan est mis à jour avant de coder. Aucun code n'est
écrit dans ce document ; « repris de » signifie que le comportement et les valeurs du
fichier cité (commit `9a105ff`) sont conservés, le code étant réécrit proprement.

Chaque tranche = un commit ; après chaque tranche l'app démarre et `npm run check` passe
(G6). Dans les tranches 1 à 3, les écrans actuels utilisent progressivement le nouveau
socle ; l'ancien code est supprimé au fur et à mesure.

### Tranche 1 — Thème, traductions et enregistrement dans `packages/core`

#### 1. `packages/core/src/theme/palette.ts` (Créer) et `packages/core/src/theme.ts` (Supprimer)

*   **Rôle :** types et valeurs de la palette commune (couleurs de base clair / sombre de
    `src/ui/theme.ts`), type de ce que fournit l'app (accent clair/sombre + couleurs
    nommées), échelles de taille du texte (`FONT_SCALE` de `src/ui/theme.ts`), rayons et
    espacements.

#### 2. `packages/core/src/theme/color.ts` (Créer)

*   **Rôle :** mélange de deux couleurs, transparence, couleur de texte lisible sur un
    fond, conversions teinte/saturation/luminosité, liste des couleurs récentes (repris de
    `src/logic/colors.ts` et `src/ui/theme.ts`).

#### 3. `packages/core/src/theme/fonts.ts` (Créer)

*   **Rôle :** noms des 6 graisses et liste à charger au démarrage. Les paquets
    `@expo-google-fonts/fredoka` et `@expo-google-fonts/dm-sans` passent des dépendances
    de l'app à celles de core (déclarées dans `packages/core/package.json`).

#### 4. `packages/core/src/theme/ThemeProvider.tsx` (Créer)

*   **Rôle :** fournit `{ palette, échelle du texte, sombre ou non }` aux composants ;
    suit le thème du téléphone en mode « Système » ; règle la couleur de fond de la
    fenêtre Android et de la barre d'état (repris de `src/App.tsx`).

#### 5. `packages/core/src/i18n/engine.ts`, `packages/core/src/i18n/I18nProvider.tsx`, `packages/core/src/i18n/core-strings.json` (Créer)

*   **Rôle :** moteur de traduction repris de `src/i18n/index.ts` (langues, détection de
    la langue du téléphone, pluriels, date courte), capable de fusionner plusieurs
    dictionnaires. `core-strings.json` reçoit les clés communes déplacées de
    `strings.json` : `back`, `cancel`, `save`, `close`, `ok`, `validate`, `confirmdel`,
    `set.title`, `set.theme`, `set.lang`, `set.size`, `set.comfort`, `set.awake`,
    `set.awake.hint`, `set.vib`, `set.vib.hint`, `set.unsupported`, `set.about`,
    `theme.*`, `size.*`, `save.full`, plus les nouvelles clés `about.*` (8 langues).

#### 6. `packages/core/src/store/createStore.tsx` et `packages/core/src/store/settings.ts` (Créer)

*   **Rôle :** `settings.ts` : type et lecture prudente des 5 réglages communs (mêmes
    défauts que `src/logic/persist.ts` : `system`, langue absente, `normal`, `false`,
    `true`). `createStore` : reçoit la clé, l'état vide de l'app et la fonction de
    lecture prudente de l'app ; charge avec `loadJSON`, enregistre avec `saveJSON`, en
    file d'attente ; fournit l'état, une fonction de modification et l'état le plus
    récent (pour « Annuler » / « Rétablir »). Repris de `src/state/AppState.tsx`.

#### 7. `packages/core/src/storage.ts` (Modifier)

*   **Rôle :** inchangé sauf si `createStore` a besoin de distinguer « rien
    d'enregistré » d'une erreur de lecture (dans ce cas, ajout d'une fonction, les deux
    existantes restent).

#### 8. App : `src/App.tsx`, `src/state/AppState.tsx`, `src/ui/theme.ts`, `src/i18n/index.ts`, `src/i18n/strings.json`, `src/i18n/extra.json` (Modifier, puis supprimer les remplacés)

*   **Rôle :** l'app utilise le thème, les traductions et l'enregistrement de core ;
    `src/i18n/game-strings.json` (Créer) garde toutes les clés non déplacées.
    `src/scoring/persist.ts` (Créer, repris de `src/logic/persist.ts` sans les
    réglages communs) fournit la lecture prudente des données.

### Tranche 2 — Composants, navigation et réglages dans `packages/core`

#### 9. `packages/core/src/ui/` (Créer) : `Txt.tsx`, `Btn.tsx`, `IconBtn.tsx`, `ConfirmBtn.tsx`, `Card.tsx`, `Tag.tsx`, `TopBar.tsx`, `rows.tsx`, `Seg.tsx`, `StatGrid.tsx`, `text.tsx`, `form.tsx`, `ColorPicker.tsx`, `Screen.tsx`, `Panel.tsx`, `Toast.tsx`

*   **Rôle :** composants listés en « Composants communs », repris de `src/ui/kit.tsx`,
    `form.tsx` et `layout.tsx` (mêmes styles, mêmes libellés). Ils lisent le thème du
    fournisseur de core. La puce (`Chip`) reçoit un élément à afficher devant le nom au
    lieu d'un joueur. Le panneau s'inscrit auprès de la navigation pour que le bouton
    retour le ferme en premier.

#### 10. `packages/core/src/nav/createNav.tsx` (Créer)

*   **Rôle :** navigation reprise de `src/state/Nav.tsx` et du bouton retour de
    `src/App.tsx`, générique : l'app donne la liste de ses écrans, leur parent et
    l'écran de départ ; core fournit l'écran courant, `aller à`, `retour`.

#### 11. `packages/core/src/settings/SettingsScreens.tsx` (Créer)

*   **Rôle :** écrans Réglages, Thème, Langue, Taille, repris de
    `src/screens/Settings.tsx`. L'app peut ajouter des lignes à « Confort » (Les 5 Rois
    ajoute « Animation de victoire »).

#### 12. `packages/core/src/device.ts` (Créer)

*   **Rôle :** vibration si le réglage est actif, écran maintenu allumé, détection de
    « moins d'animations » (repris de `src/state/AppState.tsx`, `src/App.tsx`,
    `src/screens/Victory.tsx`).

#### 13. `packages/core/src/AppShell.tsx` (Créer)

*   **Rôle :** racine commune : zones sûres de l'écran, chargement des polices et des
    données (fond uni en attendant), thème, traductions, messages temporaires, bandeau
    TEST. Les écrans de l'app sont passés en enfants ; l'app y place elle-même
    `UpdateBanner` sur l'accueil.

#### 14. `packages/core/src/AboutScreen.tsx`, `packages/core/src/TestBanner.tsx` (Modifier)

*   **Rôle :** lisent le thème et la langue du socle ; « À propos » traduit (sauf la
    phrase sur les mises à jour, voir « Traductions »). `update.ts`, `UpdateBanner.tsx`,
    `variant.ts`, `version.ts` : **non modifiés**.

#### 15. `packages/core/src/index.ts`, `packages/core/package.json` (Modifier)

*   **Rôle :** exporter les nouveaux modules ; déclarer les dépendances nouvellement
    utilisées par core (`react-native-svg`, `react-native-safe-area-context`,
    `expo-font`, `expo-keep-awake`, `expo-localization`, `expo-status-bar`,
    `expo-system-ui`, polices).

#### 16. App : `src/ui/kit.tsx`, `src/ui/form.tsx`, `src/ui/layout.tsx`, `src/state/Nav.tsx`, `src/screens/Settings.tsx` (Supprimer après bascule des écrans sur core)

*   **Rôle :** les écrans actuels importent les composants de core ; `Avatar`,
    `AvatarRow`, `Crown` et `SuitIcon` quittent `kit.tsx` vers leurs nouveaux fichiers
    (points 18 et 22).

### Tranche 3 — Module `src/scoring/` de l'app

#### 17. `src/scoring/types.ts`, `src/scoring/game.ts`, `src/scoring/stats.ts`, `src/scoring/actions.ts` (Créer)

*   **Rôle :** formes des données (recopiées de `src/logic/types.ts`), totaux,
    classement, meneurs, distributeur, partie terminée (repris de `src/logic/game.ts`,
    nombre de manches reçu en paramètre), statistiques de partie, de joueur et de groupe,
    toutes les modifications des données (repris de `src/logic/actions.ts`).
    L'enregistrement d'une manche reçoit des scores et un détail déjà validés par le jeu.

#### 18. `src/scoring/Avatar.tsx` (Créer)

*   **Rôle :** avatar (initiale ou photo, couleur, petit symbole reçu en paramètre) et
    rangée d'avatars, repris de `src/ui/kit.tsx`.

#### 19. `src/scoring/PlayerPanel.tsx`, `CropPanel.tsx`, `GroupPanel.tsx`, `panels.tsx` (Créer)

*   **Rôle :** repris de `src/screens/panels.tsx`, un fichier par panneau ; suppression
    en 2 temps avec le bouton commun.

#### 20. `src/scoring/Players.tsx`, `GroupScreen.tsx`, `History.tsx`, `Setup.tsx`, `Victory.tsx` (Créer)

*   **Rôle :** repris des écrans du même nom ; la célébration reçoit les symboles et
    couleurs de sa pluie en paramètre.

#### 21. `src/scoring/index.ts` (Créer) et `eslint.config.js` (Modifier)

*   **Rôle :** seule porte d'entrée du module ; règles `no-restricted-imports` décrites
    en « Trois couches ».

### Tranche 4 — Le jeu des 5 Rois

#### 22. `src/game/rules.ts`, `src/game/entry.ts`, `src/game/colors.ts`, `src/game/Crown.tsx`, `src/game/SuitIcon.tsx` (Créer)

*   **Rôle :** règles et scores possibles (repris de `src/logic/rules.ts`), saisie par
    cartes (repris de `src/logic/sheet.ts`), couleurs de cartes et couleurs
    supplémentaires des joueurs (repris de `src/logic/colors.ts` et `src/ui/theme.ts`),
    dessins de la couronne et des symboles.

#### 23. `src/screens/Home.tsx`, `src/screens/Rules.tsx`, `src/screens/ScoreEntry.tsx` (Créer, remplacent les fichiers du même rôle)

*   **Rôle :** accueil, Règles et cartes, saisie d'une manche (ex-`Sheet.tsx`, avec
    « ← Corriger la manche n-1 » et le retour à la saisie en cours).

#### 24. `src/screens/game/GameScreen.tsx`, `GameHeader.tsx`, `RoundBanner.tsx`, `RankTab.tsx`, `TableTab.tsx`, `StatsTab.tsx` (Créer, remplacent `src/screens/Game.tsx`)

*   **Rôle :** écran de partie découpé, repris de `src/screens/Game.tsx`.

#### 25. `src/App.tsx`, `src/nav.ts`, `src/store.ts` (Créer / réécrire)

*   **Rôle :** liste des écrans et parents (table `BACK` actuelle), enregistrement
    (clé `the-five-crowns.state.v1`), racine `AppShell` + écrans + `UpdateBanner` sur
    l'accueil.

#### 26. Anciens fichiers restants (Supprimer)

*   **Rôle :** `src/logic/*`, `src/screens/*` remplacés, `src/state/*`, `src/ui/*`,
    `src/screens/common.ts`.

#### 27. `app.config.ts`, `package.json`, `index.ts` de l'app (Modifier si nécessaire)

*   **Rôle :** aucun changement d'identité, de permission ni de version ; dépendances
    mises à jour (polices passées à core).

### Tranche 5 — Tests, modèle et documentation

#### 28. Tests de l'app (Déplacer / créer)

*   `test/rules.test.ts`, `test/entry.test.ts` (ex-`sheet.test.ts`), `test/game.test.ts`,
    `test/actions.test.ts`, `test/persist.test.ts`, `test/i18n.test.ts`,
    `test/app-config.test.ts` : portés vers les nouveaux fichiers, **mêmes valeurs
    attendues** (ils sont portés dès la tranche où leur fichier change).
*   `test/fixtures/state-test13.json` + `test/compat.test.ts` : un état complet écrit
    par le code de la TEST n°13 est relu puis réécrit ; le JSON obtenu est identique.
*   `test/fixtures/strings-test13.json` + `test/strings.test.ts` : l'union des
    dictionnaires de core et de l'app est égale à l'ancien `strings.json` + `extra.json`,
    plus les seules clés `about.*`.
*   `test/size.test.ts` : jeu « grande famille », taille du JSON et temps de lecture et
    d'écriture notés.
*   `test/flow.test.tsx` (D4) : créer 3 joueurs, lancer une partie, saisir une manche,
    vérifier le classement.

#### 29. Tests de core (Créer)

*   `packages/core/test/color.test.ts`, `i18n.test.ts`, `store.test.ts` (ordre des
    écritures, « Mémoire pleine » une seule fois, réglages lus et réécrits sans perte des
    autres champs), `nav.test.ts` (table des parents, bouton retour).

#### 30. `templates/app/` (Remplir)

*   **Rôle :** `app.config.ts` (deux variantes, à adapter), `package.json`, `index.ts`,
    `src/App.tsx` (`AppShell`, un écran d'accueil, Réglages, À propos), `README.md`
    (comment copier et quoi changer), test de l'identité des deux variantes. Le modèle
    est vérifié en le copiant dans un dossier temporaire et en lançant les tests et la
    vérification de types.

#### 31. Configuration du monorepo (Modifier)

*   **Rôle :** `package.json` racine (`devDependencies` :
    `@testing-library/react-native` si D4 ; `typecheck` inclut le modèle) ;
    `jest.config.js` (`collectCoverageFrom` inclut `.tsx`).

#### 32. `apps/game/the-five-crowns/FONCTIONNALITES.md`, `CLAUDE.md` (Modifier)

*   **Rôle :** case « vérifié après reconstruction » par fonctionnalité ; CLAUDE.md :
    socle commun, règle d'imports, `src/scoring/` à déplacer au deuxième compteur
    (mise à jour complète à l'étape 5 du projet).

### Plan de vérification

*   **Types et build :** `npm run typecheck` à chaque tranche ; build TEST par
    `build-test.yml` après la fusion de la PR.
*   **Tests :** `npm test` à chaque tranche ; les 7 fichiers de tests actuels passent
    avec leurs valeurs attendues inchangées ; nouveaux tests des points 28 à 30.
*   **Analyse :** `npm run lint` (dont la règle d'imports), `npm run format:check`,
    `npm run doctor` ; `npm run check` doit passer à chaque commit.
*   **Parité visuelle :** captures web (`STUDIO_PREVIEW_WEB=1`) de chaque écran en clair
    et en sombre, avant (commit `9a105ff`) et après, comparées côte à côte ; écarts listés
    puis corrigés ou justifiés.
*   **Sur téléphone (propriétaire) :** CUJ 1 à 3 sur la TEST suivante, installée
    par-dessus la TEST n°13. Liste des changements et des risques de régression par
    rapport à la 1.0.2 fournie avec la TEST.

--------------------------------------------------------------------------------

<!-- Provenance: Indicates initial structural drafting via EGM. -->

*Drafted with EGM*
