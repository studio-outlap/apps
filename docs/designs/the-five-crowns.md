# Les 5 Rois — reconstruction et base commune des compteurs de points

*   **Auteur :** Claude (pour Studio Outlap)
*   **Statut :** Brouillon (Draft), à valider par le propriétaire
*   **Date :** 2026-12-09
*   **Référence fonctionnelle :** Les 5 Rois TEST n°13 (commit `9a105ff`), testée sur
    téléphone le 09/12/2026 ; inventaire détaillé dans
    [`apps/game/the-five-crowns/FONCTIONNALITES.md`](../../apps/game/the-five-crowns/FONCTIONNALITES.md).

--------------------------------------------------------------------------------

## Vue d'ensemble

Les 5 Rois est un compteur de points pour le jeu de cartes « Five Crowns » (11 manches,
atout qui change à chaque manche, le plus petit total gagne). L'app actuelle est une
traduction écran par écran d'une page HTML (la « v71 ») vers React Native. Elle marche
(TEST n°13 validée sur téléphone), mais son code n'a pas été pensé pour servir de modèle :
les composants visuels, la navigation, le stockage et les traductions vivent tous dans
l'app, et `packages/core` contient un thème qui n'est utilisé par personne.

Ce document décrit la **reconstruction complète** de l'app à partir de zéro, avec :

1.  exactement les **mêmes règles du jeu**, les **mêmes écrans** et les **mêmes données
    enregistrées** que la TEST n°13 (un téléphone qui a des parties les garde) ;
2.  un **socle visuel commun** dans `packages/core` (thème, composants, réglages,
    navigation, enregistrement), que toutes les prochaines apps réutiliseront ;
3.  une séparation nette entre ce qui est **propre au jeu des 5 Rois** (cartes, atouts,
    saisie par cartes) et ce qui est **commun à tous les compteurs de points** (joueurs,
    groupes, parties, manches, totaux, classement, historique, statistiques).

## Le problème

*   **Rien n'est réutilisable aujourd'hui.** Le prochain compteur de points devrait
    recopier environ 3 000 lignes d'interface (boutons, panneaux, fiche joueur avec photo,
    réglages…) ou repartir de rien. Deux copies divergent vite, et une correction faite
    dans l'une n'arrive jamais dans l'autre.
*   **Le code porte les traces de sa traduction depuis le HTML** : noms de variables de
    la v71 (`pal`, `tr`, `ui.sel`, `histN`), jetons de couleur au format CSS
    (`'--s-heart'`), écran « À propos » de `core` en français seulement alors que l'app
    parle 8 langues, deux thèmes concurrents (`core/theme.ts` inutilisé et
    `ui/theme.ts` de l'app).
*   **Gros fichiers** : `Game.tsx` (842 lignes), `kit.tsx` (743), `panels.tsx` (611).
    Une modification touche souvent un fichier qui mélange plusieurs écrans.
*   **Le modèle `templates/app/` est vide** : il attend justement une app de référence
    propre.

Solution proposée : reconstruire l'app en trois couches (socle commun, logique commune
des compteurs, jeu des 5 Rois), en gardant le format des données à l'identique, et en
vérifiant la parité avec la TEST n°13 par les tests existants (portés) et par une
comparaison écran par écran.

## Objectifs

*   **G1 — Parité fonctionnelle :** chaque ligne cochée de `FONCTIONNALITES.md` existe
    dans la nouvelle app et se comporte comme dans la TEST n°13 (y compris la décision du
    propriétaire : pas de message après l'enregistrement d'une manche).
*   **G2 — Données conservées :** même clé d'enregistrement
    (`the-five-crowns.state.v1`) et même format JSON. Ouvrir la nouvelle version sur un
    téléphone qui a la TEST n°13 ou la 1.0.2 affiche les mêmes joueurs, groupes, parties
    et réglages, sans action de l'utilisateur. Vérifié par un test automatique qui relit
    un fichier de données produit par l'ancienne version.
*   **G3 — Socle commun :** au moins 80 % du code d'interface (en lignes) vit dans
    `packages/core` ou dans la couche commune des compteurs ; l'app ne contient que ce qui
    est propre aux 5 Rois. Une nouvelle app peut afficher un écran thémé, traduit, avec
    réglages et « À propos », en écrivant moins de 50 lignes.
*   **G4 — Qualité :** `npm run check` passe ; la logique (règles, saisie, statistiques,
    lecture des données, traductions) garde au moins la couverture des tests actuels
    (7 fichiers de tests portés sans changer les résultats attendus), et chaque composant
    commun a au moins un test de rendu.
*   **G5 — Build TEST intact :** le workflow `build-test.yml` continue de fabriquer la
    variante TEST sans modification de son principe (même commande, même APK).

## Hors objectifs

*   **Nouvelles fonctionnalités** : aucune. Pas de nouvel écran, pas de nouvelle règle,
    pas de changement de textes (les 8 langues sont reprises telles quelles).
*   **Changement d'apparence** : le design visuel (couleurs, polices Fredoka / DM Sans,
    formes, tailles) reste celui de la TEST n°13. La reconstruction change le code, pas ce
    que voit la famille. Un éventuel travail de design est un projet séparé.
*   **Google Play** : production d'AAB, envoi vers Play, retrait du module de mise à jour
    et de `REQUEST_INSTALL_PACKAGES` (étape 4, document séparé). Le module de mise à jour
    GitHub est **conservé tel quel** dans cette reconstruction (règle de CLAUDE.md : il
    disparaît dans la première version envoyée sur Play, pas avant).
*   **iPhone, web** : l'app reste Android uniquement. La cible web ne sert qu'aux captures
    d'écran de vérification.
*   **Migration des données** : aucune, puisque le format ne change pas.
*   **Créer le deuxième compteur de points** : le document prépare la base commune, il ne
    crée pas de deuxième app.

## Questions ouvertes (décisions du propriétaire)

Ces quatre points ont plusieurs réponses défendables. Le document décrit les options ;
le propriétaire choisit. Le plan d'implémentation utilise des chemins `<COMPTEURS>` qui
dépendent de la décision D1.

*   **D1 — Où vit la logique commune des compteurs de points** (joueurs, groupes,
    parties, totaux, classement, statistiques, fiche joueur avec photo et couleur, écrans
    Joueurs / Groupes / Historique / Nouvelle partie, célébration) ?
    *   **Option A — Dans l'app, dans un dossier séparé** `apps/game/the-five-crowns/src/scoring/`,
        prêt à être déplacé. Respecte la règle actuelle de CLAUDE.md (« un module partagé
        seulement quand deux apps en ont besoin »). Inconvénient : le deuxième compteur
        devra d'abord faire ce déplacement (un travail de quelques heures, avec risque de
        régression sur Les 5 Rois). Échoue si le deuxième compteur arrive vite : le
        déplacement se fait dans l'urgence.
    *   **Option B — Dans un nouveau module partagé `packages/scoring`, dès maintenant.**
        Le deuxième compteur l'utilise directement. Inconvénient : on décide aujourd'hui de
        ce qui est « commun » sans deuxième app pour le vérifier ; certaines parties
        (célébration avec pluie de symboles de cartes, avatar avec symbole de couleur)
        devront être rendues configurables, ce qui ajoute du code. Contredit la règle
        actuelle de CLAUDE.md, qu'il faudrait modifier. Échoue si le deuxième compteur a
        un modèle très différent (scores par équipes, score qui monte au lieu de
        descendre) : `packages/scoring` devra alors être retouché.
    *   **Option C — Mixte :** la logique pure (types, totaux, classement, statistiques,
        lecture des données) dans `packages/scoring` ; les écrans restent dans l'app.
        Moins de code configurable qu'en B, mais le deuxième compteur doit recopier les
        écrans (environ 1 500 lignes), donc deux copies d'interface à maintenir.
*   **D2 — Navigation entre les écrans.**
    *   **Option A — Navigation maison** (comme aujourd'hui) : un écran à la fois, une
        table « écran → écran précédent » pour le bouton ← et le bouton retour d'Android,
        déplacée dans `packages/core`. Aucune dépendance ajoutée. Pas d'animation de
        transition entre écrans, pas de « pile » d'historique (le retour va toujours au
        même écran parent).
    *   **Option B — `expo-router`** (navigation officielle d'Expo, un fichier par écran).
        Transitions natives, gestion du retour standard. Ajoute 4 à 6 dépendances, change
        la structure des dossiers de toutes les apps et la façon de passer des données
        entre écrans ; le comportement du bouton retour peut différer légèrement de la
        TEST n°13 (il revient à l'écran précédent réellement visité, pas au parent fixe).
    *   **Option C — `@react-navigation/native-stack`** (la bibliothèque sous
        `expo-router`, sans les fichiers par écran). Transitions natives, moins de
        changements de structure qu'en B, 3 dépendances ajoutées ; même différence de
        comportement du retour qu'en B.
*   **D3 — Polices et couleurs communes.** Le socle commun reprend-il l'identité visuelle
    des 5 Rois (Fredoka pour les titres, DM Sans pour le texte, fonds gris-bleu, accent
    doré) comme **style de toute la collection**, chaque app ne changeant que sa couleur
    d'accent et ses couleurs propres (ex. les 5 couleurs de cartes) ? Ou chaque app
    choisit-elle aussi ses polices ? Le document suppose le premier choix (une collection
    reconnaissable, moins de travail par app) ; le second ajoute un réglage de polices
    par app dans le thème.
*   **D4 — Tests de rendu des écrans.** Ajouter `@testing-library/react-native` (outil de
    test standard, utilisé seulement pendant les tests, rien dans l'APK) pour vérifier
    automatiquement les parcours principaux (lancer une partie, saisir une manche) ?
    Sans lui, seule la logique est testée automatiquement et les écrans sont vérifiés à la
    main et par captures. Le document suppose « oui ».

## Parcours principaux (CUJ)

### CUJ 1 : Mise à jour sans perte de données

*   **Étant donné** un téléphone avec Les 5 Rois TEST n°13 (ou PROD 1.0.2), 5 joueurs dont
    un avec photo, 2 groupes, 3 parties terminées, 1 partie en cours à la manche 6, thème
    sombre, langue allemande, texte « Grande ».
*   **Quand** la nouvelle version est installée par-dessus, puis ouverte.
*   **Alors** l'accueil montre la partie en cours (manche 6 sur 11, même meneur, même
    atout), « Parties terminées 3 », « Liste des joueurs 5 » ; le thème sombre, l'allemand
    et la grande taille de texte sont actifs ; la photo du joueur s'affiche ; les
    statistiques d'un groupe sont identiques à celles d'avant.

### CUJ 2 : Une partie complète

*   **Étant donné** une app vide.
*   **Quand** l'utilisateur ajoute 3 joueurs depuis « Nouvelle partie », change l'ordre
    avec ↑, lance la partie, saisit 11 manches (dont une en touchant les cartes 5, 5, R et
    joker, une en tapant « 37 », une avec un score impossible corrigé), corrige la
    manche 4 depuis la saisie de la manche 5, puis enregistre la 11e manche.
*   **Alors** chaque manche n'est acceptée que si tous les scores sont saisis et qu'au
    moins un joueur est à 0 ; le score impossible est refusé avec « le plus proche » ;
    la célébration s'affiche (podium, couronne, pluie de symboles, vibration si activée) ;
    la partie apparaît dans « Parties terminées » avec le bon gagnant et le bon score ;
    « Revanche » crée une nouvelle partie avec les mêmes joueurs et le même titre.

### CUJ 3 : Gérer les joueurs et les groupes

*   **Étant donné** 4 joueurs et 2 parties terminées jouées par les 4.
*   **Quand** l'utilisateur crée un groupe de ces 4 joueurs, ouvre sa fiche, change la
    photo et la couleur d'un joueur (couleur libre via le sélecteur), puis supprime un
    autre joueur (confirmation en 2 temps).
*   **Alors** la fiche groupe montre les statistiques par joueur (victoires ▸ taux ▸
    parties) ; le nouveau nom, la photo et la couleur apparaissent aussi dans les parties
    passées ; la couleur libre apparaît dans « Couleurs récentes » ; le joueur supprimé
    disparaît de la liste et du groupe, et le groupe, réduit à 3 joueurs, reste.

### CUJ 4 : Une nouvelle app réutilise le socle

*   **Étant donné** `templates/app/` copié vers `apps/<type>/<nom-app>`.
*   **Quand** le développeur définit le nom, l'accent et un écran d'accueil.
*   **Alors** l'app démarre avec thème clair/sombre/système, 8 langues pour les textes
    communs, taille du texte, « À propos », bandeau TEST, bouton retour d'Android et
    enregistrement automatique, sans recopier de composant.

## Plan technique (architecture)

### Trois couches

```text
┌──────────────────────────────────────────────────────────────────────┐
│ apps/game/the-five-crowns  (propre au jeu des 5 Rois)                  │
│   règles (atouts, valeurs, scores possibles), saisie par cartes,       │
│   en-tête de manche, écran Règles et cartes, textes du jeu, icône      │
└───────────────▲──────────────────────────────────────────────────────┘
                │ utilise
┌───────────────┴──────────────────────────────────────────────────────┐
│ <COMPTEURS>  (commun aux compteurs de points — emplacement : D1)       │
│   joueurs, groupes, parties, manches, totaux, classement, stats,       │
│   fiche joueur (photo, couleur), Nouvelle partie, Joueurs, Groupe,     │
│   Historique, écran de partie (classement / tableau / graphique),      │
│   célébration de victoire, lecture prudente des données                │
└───────────────▲──────────────────────────────────────────────────────┘
                │ utilise
┌───────────────┴──────────────────────────────────────────────────────┐
│ packages/core  (commun à TOUTES les apps, sans logique métier)         │
│   thème (couleurs, polices, tailles), composants (Texte, Bouton,       │
│   Carte, Panneau, Toast…), navigation, enregistrement, traductions,    │
│   réglages (thème, langue, taille, confort), À propos, bandeau TEST,   │
│   vibrations, écran allumé, (mise à jour GitHub jusqu'à Play)          │
└──────────────────────────────────────────────────────────────────────┘
```

Règle de dépendance : une couche n'importe que la couche du dessous. `packages/core`
n'importe rien de `<COMPTEURS>` ni d'une app. Un test vérifie cette règle (recherche
d'imports interdits).

### Données enregistrées (inchangées)

Une seule clé AsyncStorage : `the-five-crowns.state.v1`, contenant un objet JSON. Les
variantes TEST et PROD sont deux apps Android distinctes : leurs données sont séparées
par Android. Format, identique au champ près à la TEST n°13 :

| Champ | Type | Sens |
|---|---|---|
| `roster` | `Player[]` | Liste des joueurs |
| `games` | `Game[]` | Toutes les parties (en cours et terminées) |
| `groups` | `Group[]` | Groupes de joueurs (2 joueurs au moins) |
| `activeId` | `string \| null` | Partie ouverte |
| `n` | `number ≥ 1` | Compteur pour fabriquer les identifiants (`r<n>`, `g<n>`, `q<n>`) |
| `recent` | `string[]` (≤ 10, `#rrggbb`) | Couleurs libres récentes |
| `theme` | `'system' \| 'light' \| 'dark'` | Thème |
| `lang` | `string` facultatif | Langue choisie (absente = langue du téléphone) |
| `fs` | `'vsmall' \| 'small' \| 'normal' \| 'large' \| 'xl'` | Taille du texte |
| `awake`, `vib`, `celeb` | `boolean` | Confort (défauts : `false`, `true`, `true`) |

*   `Player` : `{ id, name, suit (0–4), color?: jeton | '#rrggbb' | null, photo?: data URI | null }`.
    Les jetons de couleur gardent leur forme actuelle (`'--s-heart'`, `'--x-pink'`…),
    même si le nouveau code les nomme autrement en interne : la conversion se fait à la
    lecture et à l'écriture, dans un seul fichier, couvert par un test aller-retour.
*   `Game` : `{ id, t (ms), title?, players: Player[] (copie, ordre de jeu),
    rounds: number[][], detail?: number[][][], ended?, demo? }`.
*   `Group` : `{ id, name, ids: string[] }`.

La lecture reste « prudente » comme aujourd'hui (`persist.ts`) : tout champ abîmé est
ignoré ou remplacé par sa valeur par défaut, une photo n'est acceptée que si c'est une
image JPEG/PNG/WebP encodée, une couleur que si c'est un jeton ou `#rrggbb`. Les tests
actuels de `persist.test.ts` sont portés sans changer leurs résultats attendus, et un
nouveau test relit un fichier `fixtures/state-test13.json` écrit par l'ancienne version.

Le socle commun sépare **deux parts** de cet objet sans changer le JSON : les réglages
communs (`theme`, `lang`, `fs`, `awake`, `vib`, `celeb`), lus et modifiés par
`packages/core`, et les données de l'app (le reste), lues et modifiées par l'app. Les deux
sont enregistrées ensemble dans la même clé, en une seule écriture.

### Règles de score (propres aux 5 Rois, inchangées)

*   11 manches. Manche `r` (0 à 10) : `r + 3` cartes en main ; atout = 3, 4, 5, 6, 7, 8,
    9, 10, Valet, Dame, Roi.
*   Valeur d'une carte restée en main : 3 à 10 = sa valeur, Valet 11, Dame 12, Roi 13,
    atout de la manche 20, joker 50.
*   Stock : 2 jeux, soit 10 exemplaires par valeur, 6 jokers.
*   **Scores possibles** à la manche `r` : tous les totaux atteignables avec au plus
    `r + 3` cartes, sans la valeur de l'atout comme carte ordinaire, avec atout 20 et
    joker 50, en respectant le stock (calcul par programmation dynamique, mis en cache
    par manche). Un score impossible est refusé avec « le score possible le plus proche »
    (le plus petit en cas d'égalité). Un score déjà enregistré et impossible n'est pas
    bloqué tant qu'on ne le modifie pas.
*   Une manche n'est valide que si **tous** les scores sont saisis **et** au moins un
    joueur est à 0. Ordre des messages : score impossible, puis scores manquants, puis
    personne à 0, puis « tout est bon ».
*   Saisie d'une ligne : nombre tapé (3 chiffres, sans zéro en tête) **ou** cartes
    ajoutées une à une, ou les deux additionnés (999 au plus) ; taper un nombre remplace
    les cartes ; « 0 pt » met la ligne à 0 ; « ↶ Retour » retire la dernière carte ;
    « Effacer » vide la ligne. Une carte ne peut pas être ajoutée au-delà de `r + 3`
    cartes pour ce joueur, ni au-delà du stock total de cette valeur (tous joueurs).
    Le détail des cartes est enregistré pour pouvoir corriger la manche plus tard.

### Règles communes aux compteurs (inchangées)

*   Total d'un joueur = somme de ses manches. **Le plus petit total gagne** (propriété du
    jeu, configurable dans `<COMPTEURS>` : `lowWins: true` pour Les 5 Rois).
*   Rang = 1 + nombre de joueurs strictement meilleurs (ex æquo possibles). Meneurs = tous
    les joueurs au meilleur total. « X gagne » / « X & Y gagnent ».
*   Distributeur de la manche `r` = joueur `r mod n` dans l'ordre de jeu.
*   Partie terminée = toutes les manches jouées (11 ici, `rounds` configurable) ou arrêtée
    avant (`ended`).
*   Statistiques d'une partie : total, moyenne par manche (arrondie), pire manche,
    sorties (manches à 0), plus gros score (joueur et manche, le premier rencontré à
    égalité), joueur avec le plus de sorties (le premier du classement à égalité), écart
    entre le 1er et le dernier ; courbes des points cumulés, échelle par paliers de 40.
*   Statistiques d'un joueur (parties terminées avec au moins une manche) : parties,
    % de victoires, points par partie, meilleur total, victoires, manches à 0, adversaire
    le plus fréquent (le premier rencontré à égalité).
*   Statistiques de groupe : uniquement les parties terminées jouées avec **exactement**
    les membres encore existants du groupe ; tri victoires ▸ taux ▸ parties jouées.
*   Joueurs : nom 16 caractères (obligatoire) ; modifier un joueur répercute nom, photo et
    couleur dans toutes ses parties ; supprimer un joueur le retire des groupes, et un
    groupe réduit à moins de 2 joueurs disparaît. Groupes : nom 24 caractères (« Groupe n »
    par défaut), 2 joueurs au moins. Titre de partie : 40 caractères. Au-delà de 7 joueurs
    (`maxPlayers`, configurable), avertissement sans blocage.
*   Revanche : mêmes joueurs avec nom/photo/couleur à jour, même titre.
*   Annuler la dernière manche (menu ⋯) : la partie redevient « en cours » ; toast de
    7 secondes avec « Rétablir ».

### Écrans

Les écrans et leur contenu sont ceux de `FONCTIONNALITES.md`, sections 2 à 11, sans
changement. Répartition dans les couches :

| Écran / panneau | Couche | Notes |
|---|---|---|
| Accueil | app (assemble des blocs `<COMPTEURS>`) | En-tête propre au jeu (couronne, « Les 5 Rois », 5 symboles), liste « En cours » et liens communs |
| Règles et cartes (écran + panneau 📖) | app | Entièrement propre au jeu |
| Parties terminées | `<COMPTEURS>` | Paquets de 60, ligne de partie avec gagnant |
| Joueurs et groupes, fiche groupe | `<COMPTEURS>` | |
| Fiche joueur (panneau) : photo, recadrage, couleurs, stats | `<COMPTEURS>` | Le symbole de carte de l'avatar est fourni par l'app (`decor`) |
| Nouvelle partie | `<COMPTEURS>` | |
| Partie : en-tête, menu ⋯, onglets Classement / Tableau / Stats, boutons bas | `<COMPTEURS>` | L'app fournit le bandeau de manche (grande carte d'atout, pastilles) et le libellé des lignes du tableau (atout + n°) |
| Saisie d'une manche | app (sur un panneau `core`) | Touches cartes, scores possibles : propre aux 5 Rois. Le contrat commun est « une saisie renvoie un tableau de scores et un détail facultatif » |
| Célébration | `<COMPTEURS>` | Podium, couronne, animations ; l'app fournit les symboles de la pluie et leurs couleurs |
| Réglages, Thème, Langue, Taille, À propos | `packages/core` | L'app peut ajouter des lignes (aucune pour Les 5 Rois) |

L'écran de partie est découpé en fichiers d'au plus ~250 lignes : en-tête et menu,
onglet Classement, onglet Tableau, onglet Stats (graphique), boutons bas.

### Socle visuel commun (`packages/core`)

**Thème.** Un `ThemeProvider` calcule la palette à partir du réglage (`system` / `light`
/ `dark`) et de la palette de l'app. La palette commune reprend les valeurs actuelles des
5 Rois (décision D3) :

| Rôle | Clair | Sombre |
|---|---|---|
| `bg` (fond) | `#ECEDF4` | `#11101C` |
| `surface` (cartes) | `#FFFFFF` | `#1B192D` |
| `surface2` (zones secondaires) | `#E2E4EE` | `#262340` |
| `fg` (texte) | `#16162B` | `#F2EFFA` |
| `muted` (texte secondaire) | `#585B76` | `#A09CBD` |
| `line` (traits) | `#D2D5E3` | `#34304F` |
| `good` / `bad` | `#13806B` / `#C0392F` | `#46C9A8` / `#FF7A70` |

Chaque app fournit : `accent`, `onAccent`, `accentInk` (accent lisible sur fond) en
clair et sombre, et un dictionnaire de **couleurs nommées** propres à l'app (pour Les
5 Rois : les 5 couleurs de cartes et 5 couleurs supplémentaires, valeurs actuelles).
Utilitaires : `mix(a, %, b)`, `alpha(c, a)`, `readable(c)` (texte noir ou blanc lisible).

**Typographie.** Fredoka (titres : 500, 600, 700) et DM Sans (texte : 400, 500, 700),
chargées une graisse par import comme aujourd'hui. Toutes les tailles sont multipliées
par le réglage « Taille du texte » (×0,8, ×0,9, ×1, ×1,12, ×1,25), et le zoom du
téléphone est limité à ×1,4. Chiffres à chasse fixe pour les scores.

**Mesures.** Colonne de 480 px au plus, centrée, marges de 16 px. Rayons : 10 (petits
boutons), 12, 16 (boutons), 18 (cartes). Bouton principal : 54 px de haut (42 en petit),
zone de toucher d'au moins 44 px partout.

**Composants communs** (repris des composants actuels, renommés en français clair dans
les commentaires, mêmes rendus) :

| Composant | Rôle |
|---|---|
| `Txt` | Texte avec police, taille mise à l'échelle, couleur |
| `Btn` | Bouton plein, discret (`ghost`), petit (`sm`), danger, désactivé, largeur partagée (`flex`) |
| `IconBtn` | Bouton rond à symbole (←, ⚙, ⋯, 📖) |
| `ConfirmBtn` | Bouton de suppression en 2 temps (« Supprimer » → « Confirmer la suppression ») |
| `Card`, `Tag`, `SecHead`, `Lead`, `Note`, `Empty` | Blocs de mise en page et de texte |
| `TopBar` | Barre de titre avec ← et action à droite |
| `ListRow`, `NavRow` | Lignes de liste touchables (avec ✓ pour les choix) |
| `Seg` | Onglets segmentés |
| `StatGrid` | Grille de chiffres clés |
| `Field`, `Label`, `Chip`, `Slider` | Formulaires |
| `HueSlider`, `SVSquare` | Sélecteur de couleur libre |
| `Screen` | Écran défilant + barre d'actions en bas (`cta`) |
| `Panel` | Panneau qui monte du bas, fermé par le bouton retour |
| `Toast` | Message de 7 s avec une action facultative |
| `TestBanner`, `UpdateBanner`, `AboutScreen` | Existants, adaptés au nouveau thème et traduits |

**Interactions communes.** Bouton retour d'Android = panneau ouvert fermé, sinon écran
parent, sinon sortie de l'app. Vibration légère (12 ms) à chaque touche de saisie et
35 ms à la validation, si le réglage est actif. Écran maintenu allumé sur l'écran de
partie si le réglage est actif. Animations coupées si le téléphone demande de réduire
les animations. Tous les boutons ont un libellé pour le lecteur d'écran, traduit.

**Traductions.** Un moteur commun (`t`, `tn` avec les règles de pluriel des 8 langues,
date courte) et deux dictionnaires fusionnés : textes communs (retour, annuler,
enregistrer, réglages, thème, langue, taille, confort, À propos…) dans `packages/core`,
textes du jeu dans l'app. Les textes actuels sont **déplacés, pas réécrits** : un script
de vérification compare, pour chaque langue et chaque clé, l'ancien et le nouveau texte.
L'écran « À propos » est traduit dans les 8 langues (il est aujourd'hui en français
seulement ; les traductions des 6 nouvelles phrases sont ajoutées, c'est le seul texte
nouveau).

**Navigation.** Selon D2. Pour l'option A : `createNav(table des parents)` dans
`packages/core` fournit `go(écran, paramètres)`, `back()`, l'écran courant et branche le
bouton retour d'Android ; l'état d'interface gardé entre écrans (sélection de
« Nouvelle partie », onglet de la partie, nombre de parties affichées) reste dans l'app.

**Enregistrement.** `createStore({ key, normalize, empty })` dans `packages/core` :
charge une fois au démarrage (écran de la couleur de fond en attendant), applique des
modifications sous forme de fonctions pures, enregistre chaque modification dans
l'ordre (la dernière gagne), affiche une seule fois « Mémoire pleine » si l'écriture
échoue. Comportement identique à `AppState.tsx`.

### Variantes TEST et PROD, mise à jour

`app.config.ts` garde exactement les identifiants, noms, icônes, permissions
(`REQUEST_INSTALL_PACKAGES`, `VIBRATE`), permission micro bloquée et architectures ARM
actuels. La mise à jour par GitHub reste active jusqu'à l'étape 4 (retrait préparé
séparément).

## Alternatives envisagées

### Alternative A : retoucher le code actuel au lieu de le reconstruire

*   **Avantages :** moins de risque de régression ; chaque modification est petite.
*   **Inconvénients :** garde les noms et la structure hérités du HTML ; le découpage en
    couches demanderait de toute façon de toucher presque chaque fichier.
*   **Raison du rejet :** rejeté par le propriétaire (demande explicite d'une
    reconstruction complète propre). Le risque est compensé par le portage des tests et la
    vérification de parité écran par écran.

### Alternative B : changer aussi l'apparence pendant la reconstruction

*   **Avantages :** un seul passage sur tous les écrans.
*   **Inconvénients :** impossible de distinguer une régression d'un changement voulu
    quand on compare avec la TEST n°13 ; la famille voit un changement en même temps que
    le passage à Google Play.
*   **Raison du rejet :** rejeté par l'auteur : la parité visuelle est le moyen principal
    de vérifier la reconstruction.

### Alternative C : nouveau format de données (version 2) avec migration

*   **Avantages :** noms de champs plus clairs (`players` au lieu de `roster`, couleurs
    sans syntaxe CSS).
*   **Inconvénients :** une migration à écrire et à tester, un risque de perte de données
    sur les téléphones de la famille, aucun bénéfice visible.
*   **Raison du rejet :** rejeté par l'auteur ; le propriétaire a demandé « les mêmes
    données ». Les noms internes peuvent être plus clairs, la conversion se fait à la
    lecture et à l'écriture.

### Alternative D : bibliothèque de composants existante (React Native Paper, Tamagui…)

*   **Avantages :** composants déjà testés, thèmes intégrés.
*   **Inconvénients :** dépendance lourde, style Material très différent de l'identité
    actuelle, à reconfigurer composant par composant pour retrouver le rendu de la TEST
    n°13 ; mises à jour à suivre à chaque SDK Expo.
*   **Raison du rejet :** rejeté par l'auteur : les 20 composants nécessaires existent
    déjà et sont simples.

--------------------------------------------------------------------------------

## Exigences non fonctionnelles

*   **Données et vie privée :** aucune donnée ne quitte le téléphone ; le seul accès
    réseau reste la vérification de mise à jour GitHub (supprimée à l'étape 4). Les
    photos restent des images de 160 px encodées dans les données. Contrôle d'entrée des
    photos et couleurs conservé (sécurité : une valeur enregistrée ne peut pas devenir une
    adresse ou du code).
*   **Performance :** démarrage sans écran blanc visible au-delà du chargement actuel ;
    calcul des scores possibles mis en cache par manche (≤ 11 calculs par session) ;
    listes longues (historique) affichées par paquets de 60 comme aujourd'hui.
*   **Taille de l'APK :** pas plus de 5 % au-dessus de la TEST n°13 (≈ 36 Mo), mesuré
    sur le build TEST. Les dépendances ajoutées pour D2 (options B ou C) comptent ici.
*   **Déploiement et retour arrière :** livraison par une PR vers `develop`, puis build
    TEST normal. En cas de problème après fusion, retour arrière par `git revert` du
    commit de fusion sur `develop` : le build TEST suivant reprend l'ancienne app, et les
    données restent lisibles puisque leur format n'a pas changé.

--------------------------------------------------------------------------------

### Ressources

*   [`CLAUDE.md`](../../CLAUDE.md) : règles de la collection (sections 2 à 4, 8).
*   [`apps/game/the-five-crowns/FONCTIONNALITES.md`](../../apps/game/the-five-crowns/FONCTIONNALITES.md) : inventaire de parité.
*   Code de la TEST n°13 : commit `9a105ff`.

### Améliorations futures

*   Écran de comparaison de versions intégré au tableau de bord (hors app).
*   Sauvegarde / restauration des données vers un fichier (demande éventuelle de la
    famille si un téléphone change).
*   Thème « contraste élevé » commun à toutes les apps.

--------------------------------------------------------------------------------

## Plan d'implémentation détaillé (Detailed Implementation Plan)

`<COMPTEURS>` désigne `packages/scoring/src` (D1 option B), ou
`apps/game/the-five-crowns/src/scoring` (option A). En option C, les fichiers
`logic/*` de `<COMPTEURS>` vont dans `packages/scoring/src` et les fichiers `ui/*` et
`screens/*` dans l'app. Aucun code n'est écrit dans ce document.

Ordre de travail : 1) `packages/core`, 2) `<COMPTEURS>`, 3) l'app, 4) suppression de
l'ancien code de l'app, 5) vérifications. Un commit par bloc.

### Fichiers à créer ou modifier

#### 1. `packages/core/src/theme/palette.ts` (Créer, remplace `packages/core/src/theme.ts`)

*   **Type / portée :** module TypeScript.
*   **Changements :** types `Mode = 'system' | 'light' | 'dark'`, `BasePalette` (rôles du
    tableau « Thème »), `AppColors = { light: {accent, onAccent, accentInk, named:
    Record<string,string>}, dark: {...} }`, `Palette = BasePalette & AppColors[mode] &
    { dark: boolean }`. Constantes `BASE_LIGHT`, `BASE_DARK` (valeurs actuelles).
    `makePalette(dark, app)`. `FONT_SCALE` (valeurs actuelles des 5 Rois), `radius`,
    `space`.

#### 2. `packages/core/src/theme/color.ts` (Créer)

*   **Changements :** `mix`, `alpha`, `readable`, `isHex`, `hex2hsv`, `hsv2hex`,
    `pushRecent` (déplacés depuis `logic/colors.ts` et `ui/theme.ts`, même calcul).

#### 3. `packages/core/src/theme/fonts.ts` (Créer)

*   **Changements :** table `FONTS` (6 graisses) et objet `FONT_ASSETS` à passer à
    `useFonts` ; dépendances `@expo-google-fonts/*` déplacées dans
    `packages/core/package.json` (D3).

#### 4. `packages/core/src/theme/ThemeProvider.tsx` (Créer)

*   **Changements :** contexte `{ pal, scale, mode }` ; `useTheme()` ; calcule `dark` à
    partir du réglage et de `useColorScheme()` ; met la couleur de fond de la fenêtre
    Android (`expo-system-ui`) et la barre d'état.

#### 5. `packages/core/src/i18n/engine.ts` et `packages/core/src/i18n/core-strings.json` (Créer)

*   **Changements :** `Lang`, `LANGS`, `LOCALE`, `detectLang`, `pluralSuffix`,
    `makeTranslator(lang, ...dictionnaires)` → `{ t, tn, fmtDate, lang }` (même
    comportement que `i18n/index.ts`). `core-strings.json` : clés communes déplacées
    depuis `strings.json` (`back`, `cancel`, `save`, `close`, `ok`, `validate`,
    `confirmdel`, `set.*`, `theme.*`, `size.*`, `set.about`, `save.full`) + clés `about.*`
    nouvelles (8 langues). `I18nProvider` et `useT()`.

#### 6. `packages/core/src/store/createStore.tsx` (Créer)

*   **Changements :** `createStore<S>({ key, empty, normalize })` →
    `{ StoreProvider, useStore, loadInitial }`. `useStore()` renvoie
    `{ s, update(f), get() }`. Écritures en file, avertissement « Mémoire pleine » une
    fois (via `Toast`). Remplace `state/AppState.tsx` (partie données).

#### 7. `packages/core/src/settings/types.ts`, `packages/core/src/settings/SettingsProvider.tsx` (Créer)

*   **Changements :** `CommonSettings = { theme, lang?, fs, awake, vib, celeb }`, lecture
    prudente `normalizeSettings(raw)` (mêmes défauts que `persist.ts`). Le provider reçoit
    `settings` et `setSettings` de l'app (qui les enregistre dans son objet unique) et
    fournit thème, traductions et `buzz()`.

#### 8. `packages/core/src/settings/SettingsScreens.tsx` (Créer)

*   **Changements :** `SettingsScreen` (Thème, Langue, Taille, Confort : écran allumé,
    vibrations, animation de victoire — chaque ligne de confort peut être masquée par
    l'app —, À propos), `ChoiceScreen`, `ThemeScreen`, `LangScreen`, `SizeScreen`.
    Mêmes rendus que `screens/Settings.tsx`.

#### 9. `packages/core/src/ui/*.tsx` (Créer) : `Txt.tsx`, `Btn.tsx`, `IconBtn.tsx`, `ConfirmBtn.tsx`, `Card.tsx`, `Tag.tsx`, `TopBar.tsx`, `rows.tsx` (`ListRow`, `NavRow`), `Seg.tsx`, `StatGrid.tsx`, `text.tsx` (`SecHead`, `Lead`, `Note`, `Empty`), `form.tsx` (`Field`, `Label`, `Chip`, `Slider`), `ColorPicker.tsx` (`HueSlider`, `SVSquare`), `Screen.tsx` (`Screen`, `Cta`), `Panel.tsx`, `Toast.tsx` (`ToastProvider`, `useToast`, `ToastHost`)

*   **Changements :** composants du tableau « Composants communs », mêmes styles et mêmes
    libellés d'accessibilité que `ui/kit.tsx`, `ui/form.tsx`, `ui/layout.tsx`. Ils lisent
    le thème par `useTheme()`, jamais par un contexte d'app. `Chip` reçoit un élément
    `lead` (avatar) au lieu d'un `Player`.

#### 10. `packages/core/src/nav/createNav.tsx` (Créer, si D2 = option A)

*   **Changements :** `createNav<V extends string, P>(parents: Record<V, V | null>,
    initial)` → `{ NavProvider, useNav }` avec `view`, `params`, `go`, `back`, et bouton
    retour Android (fermeture du panneau ouvert d'abord, via un registre tenu par
    `Panel`). Si D2 = B ou C : à la place, un fichier `packages/core/src/nav/stack.tsx`
    qui configure la pile avec le thème commun.

#### 11. `packages/core/src/device.ts` (Créer)

*   **Changements :** `useKeepAwake(actif)`, `buzz(motif)`, `useReduceMotion()`.

#### 12. `packages/core/src/AppShell.tsx` (Créer)

*   **Changements :** composant racine commun : `SafeAreaProvider`, chargement des
    polices et des données (fond uni en attendant), `ThemeProvider`, `I18nProvider`,
    `ToastProvider`, `TestBanner`, `UpdateBanner` (sur l'écran d'accueil seulement, monté
    une fois), `ToastHost`. Paramètres : `store`, `appColors`, `strings`, `home`
    (identifiant de l'écran d'accueil), `children` (le routeur de l'app).

#### 13. `packages/core/src/AboutScreen.tsx`, `TestBanner.tsx`, `UpdateBanner.tsx` (Modifier)

*   **Changements :** lisent `useTheme()` et `useT()` au lieu d'un `theme` passé en
    paramètre ; textes traduits (`about.*`, `update.*`). Le fonctionnement de la mise à
    jour (`update.ts`) ne change pas.

#### 14. `packages/core/src/index.ts`, `packages/core/package.json` (Modifier)

*   **Changements :** exporter les nouveaux modules ; ajouter en `peerDependencies`
    `react-native-svg`, `react-native-safe-area-context`, `expo-font`, `expo-keep-awake`,
    `expo-localization`, `expo-status-bar`, `expo-system-ui`, polices.

#### 15. `packages/core/src/theme.ts` (Supprimer)

*   **Changements :** remplacé par `theme/palette.ts` ; personne ne l'importait.

#### 16. `<COMPTEURS>/logic/types.ts` (Créer)

*   **Changements :** `Player`, `Game`, `Group`, `ScoringData = { roster, games, groups,
    activeId, n, recent }`, `GameRules = { rounds, lowWins, maxPlayers, dealer:
    'rotate' }`.

#### 17. `<COMPTEURS>/logic/game.ts`, `<COMPTEURS>/logic/stats.ts` (Créer)

*   **Changements :** `isDone`, `totals`, `ranks`, `leaders`, `standingOrder`,
    `dealerIndex`, `bestScore` (game.ts) ; `gameStats`, `playerSummary`,
    `frequentOpponent`, `groupGames`, `groupSummaries` (stats.ts). Même calcul que
    `logic/game.ts`, paramétré par `GameRules` (`rounds`, `lowWins`).

#### 18. `<COMPTEURS>/logic/actions.ts` (Créer)

*   **Changements :** toutes les fonctions pures de `logic/actions.ts` (ajout rapide,
    fiche joueur, suppression, groupes, démarrer, revanche, renommer, terminer,
    supprimer, enregistrer une manche `saveRound(s, gameId, idx, scores, detail?)`,
    annuler / rétablir). `saveRound` remplace `saveSheet` : la validation propre au jeu
    est faite avant par l'app.

#### 19. `<COMPTEURS>/logic/persist.ts` (Créer)

*   **Changements :** `normalizeScoring(raw)` : partie données de `normalize` (joueurs,
    parties, groupes, `activeId`, `n`, `recent`), mêmes contrôles (`okPhoto`, `okColor`,
    11 manches max via `rules.rounds`).

#### 20. `<COMPTEURS>/ui/Avatar.tsx` (Créer)

*   **Changements :** `Avatar`, `AvatarRow`, `playerColor`. Le petit badge (symbole de
    carte) est fourni par l'app via un contexte `ScoringDecor` (`badge(player)`,
    `colorOf(token)`).

#### 21. `<COMPTEURS>/ui/ScoringProvider.tsx` (Créer)

*   **Changements :** contexte `{ rules, decor, strings }` passé par l'app ;
    `decor` = `{ badge, rainGlyphs, rainColors, colorTokens, defaultColor(i) }`.

#### 22. `<COMPTEURS>/screens/PlayerPanel.tsx`, `CropPanel.tsx`, `GroupPanel.tsx`, `panels.tsx` (Créer)

*   **Changements :** contenu de `screens/panels.tsx` découpé par panneau, même
    comportement (photo : appareil frontal ou galerie, réduction à 900 px, recadrage carré
    déplacer + zoom, 160 px JPEG ; couleurs ; stats ; suppression en 2 temps).

#### 23. `<COMPTEURS>/screens/Players.tsx`, `GroupScreen.tsx`, `History.tsx`, `Setup.tsx` (Créer)

*   **Changements :** écrans repris de `screens/Players.tsx`, `History.tsx`, `Setup.tsx`,
    avec les composants de `packages/core`.

#### 24. `<COMPTEURS>/screens/game/GameScreen.tsx`, `GameHeader.tsx`, `RankTab.tsx`, `TableTab.tsx`, `StatsTab.tsx`, `GameCta.tsx` (Créer)

*   **Changements :** `screens/Game.tsx` découpé. Points d'extension fournis par l'app :
    `RoundBanner` (bandeau de manche), `roundLabel(r)` (étiquette de ligne du tableau),
    `ScoreEntry` (panneau de saisie).

#### 25. `<COMPTEURS>/screens/Victory.tsx` (Créer)

*   **Changements :** repris de `screens/Victory.tsx` ; symboles et couleurs de la pluie
    lus dans `decor`.

#### 26. `<COMPTEURS>/i18n/scoring-strings.json` (Créer)

*   **Changements :** clés communes aux compteurs déplacées depuis `strings.json`
    (joueurs, groupes, parties, classement, stats, saisie générique, menu, toasts…).

#### 27. `<COMPTEURS>/index.ts` et, en option B ou C, `packages/scoring/package.json`, `packages/scoring/tsconfig.json` (Créer)

*   **Changements :** exports ; paquet `@studio-outlap/scoring` dépendant de
    `@studio-outlap/core`.

#### 28. `apps/game/the-five-crowns/src/game/rules.ts` (Créer, remplace `logic/rules.ts`)

*   **Changements :** `WILDS`, `ROUNDS`, `MAXP`, `WILD_PTS`, `JOKER_PTS`,
    `cardsInRound`, `supply`, `cardValues`, `reach`, `nearest`, `okScore`, `faceLabel`,
    `FIVE_CROWNS_RULES: GameRules` (11 manches, `lowWins`, 7 joueurs).

#### 29. `apps/game/the-five-crowns/src/game/entry.ts` (Créer, remplace `logic/sheet.ts`)

*   **Changements :** état et règles de la saisie (`newEntry`, `editEntry`, `addCard`,
    `removeCard`, `clearRow`, `zeroRow`, `typeRow`, `chipCount`, `canAddCard`,
    `badRows`, `entryStatus`, `canSave`, `rowSummary`, `toScores` → `{ scores,
    detail }`). Même comportement que `sheet.ts`.

#### 30. `apps/game/the-five-crowns/src/game/colors.ts` (Créer)

*   **Changements :** `COLOR_TOKENS`, `SUIT_TOKENS`, `SUIT_GLYPHS`, couleurs claires et
    sombres des 10 jetons (valeurs actuelles), conversion jeton enregistré ↔ nom interne.

#### 31. `apps/game/the-five-crowns/src/screens/Home.tsx`, `Rules.tsx`, `ScoreEntry.tsx`, `RoundBanner.tsx` (Créer, remplacent les fichiers du même rôle)

*   **Changements :** accueil (en-tête du jeu + blocs communs), Règles et cartes (écran
    et panneau), saisie par cartes (ex-`Sheet.tsx`, y compris « ← Corriger la manche
    n-1 » et le retour à la saisie en cours), bandeau de manche.

#### 32. `apps/game/the-five-crowns/src/ui/Crown.tsx`, `SuitIcon.tsx` (Créer)

*   **Changements :** dessins SVG de la couronne aux 5 couleurs et des symboles.

#### 33. `apps/game/the-five-crowns/src/i18n/game-strings.json` (Créer, remplace `strings.json` et `extra.json`)

*   **Changements :** clés propres au jeu (`brand.*`, `app.tag`, `wn`, `rl.*`, `rc.*`,
    `cards.*`, `chip.*`, `wild*`, `joker`, `msg.imp`, `round.*`…). Les trois
    dictionnaires (core, compteurs, jeu) contiennent ensemble exactement les clés de
    l'ancien `strings.json` + `extra.json`, avec les mêmes textes.

#### 34. `apps/game/the-five-crowns/src/App.tsx`, `src/store.ts`, `src/nav.ts` (Créer, remplacent `App.tsx`, `state/*`)

*   **Changements :** `store.ts` : `createStore` avec la clé `the-five-crowns.state.v1`,
    `normalize = normalizeSettings + normalizeScoring` ; `nav.ts` : table des écrans et
    parents (identique à `BACK`) ; `App.tsx` : `AppShell` + `ScoringProvider` + routeur.

#### 35. Anciens fichiers de l'app (Supprimer)

*   **Changements :** `src/logic/*`, `src/screens/*`, `src/state/*`, `src/ui/*`,
    `src/i18n/index.ts`, `src/i18n/strings.json`, `src/i18n/extra.json` après création
    des remplaçants.

#### 36. `apps/game/the-five-crowns/app.config.ts`, `package.json`, `index.ts` (Modifier si nécessaire)

*   **Changements :** aucun changement d'identité, de permission ni de version.
    Dépendances ajoutées / retirées selon D1–D2 (paquet `@studio-outlap/scoring`).

#### 37. Tests (Créer / déplacer)

*   `apps/game/the-five-crowns/test/rules.test.ts`, `entry.test.ts` (ex-`sheet.test.ts`),
    `game.test.ts`, `actions.test.ts`, `persist.test.ts`, `i18n.test.ts`,
    `app-config.test.ts` : portés vers les nouveaux modules, **mêmes valeurs attendues**.
*   `apps/game/the-five-crowns/test/fixtures/state-test13.json` +
    `compat.test.ts` : relit un état complet écrit par l'ancien code et vérifie que
    relire puis réenregistrer donne exactement le même JSON.
*   `apps/game/the-five-crowns/test/strings.test.ts` : l'union des 3 dictionnaires est
    égale à l'ancien `strings.json` + `extra.json` (copie figée dans `fixtures/`), plus
    les clés `about.*` / `update.*`.
*   `packages/core/test/color.test.ts`, `i18n.test.ts`, `store.test.ts`,
    `settings.test.ts`, `ui.test.tsx` (rendu de chaque composant, D4),
    `layers.test.ts` (aucun import interdit entre couches).
*   `<COMPTEURS>` : `test/flow.test.tsx` (D4) : créer 3 joueurs, lancer, saisir une
    manche, voir le classement.

#### 38. Configuration du monorepo (Modifier)

*   **Changements :** `package.json` racine (`typecheck` inclut `packages/scoring` en
    option B/C ; `devDependencies` `@testing-library/react-native` si D4) ;
    `jest.config.js` (`testMatch` inchangé, `collectCoverageFrom` inclut `.tsx`).

#### 39. `apps/game/the-five-crowns/FONCTIONNALITES.md` (Modifier)

*   **Changements :** colonne de vérification de la reconstruction (case par
    fonctionnalité, cochée après vérification sur capture ou sur téléphone).

### Plan de vérification

*   **Compilation / build :** `npm run typecheck` ; build TEST par le workflow après
    fusion (`./gradlew assembleRelease`), APK installé par le propriétaire.
*   **Tests :** `npm test` ; les 7 fichiers de tests actuels passent avec leurs valeurs
    attendues inchangées ; nouveaux tests du point 37.
*   **Analyse statique :** `npm run lint`, `npm run format:check`, `npm run doctor`
    (expo-doctor) ; `npm run check` doit passer.
*   **Couverture :** la logique (`rules`, `entry`, `game`, `stats`, `actions`,
    `persist`, `color`, `i18n`) reste au moins à la couverture actuelle.
*   **Parité visuelle :** captures web (`STUDIO_PREVIEW_WEB=1`) de chaque écran, en
    clair et en sombre, avant (commit `9a105ff`) et après, comparées côte à côte ; écarts
    listés et corrigés ou justifiés.
*   **Sur téléphone (propriétaire) :** CUJ 1 à 3 sur la TEST suivante, installée
    par-dessus la TEST n°13 (données conservées). Comparaison avec la 1.0.2 : liste des
    changements visibles et des risques de régression fournie avec la TEST.

--------------------------------------------------------------------------------

<!-- Provenance: Indicates initial structural drafting via EGM. -->

*Drafted with EGM*
