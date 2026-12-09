# Les 5 Rois — inventaire des fonctionnalités (référence : version HTML v71)

Liste de contrôle de la réécriture React Native. **Tout ce qui est ici existe dans la v71
et doit exister dans l'app.** Une case n'est cochée que lorsque la fonctionnalité est faite
ET vérifiée. Copie de la v71 : hors dépôt, dans la sauvegarde du propriétaire.

Légende : ✅ fait et vérifié · 📱 fait, à vérifier sur le téléphone (n'existe pas dans le navigateur de test) · ⬜ à faire · ↔ adapté au téléphone (même fonction, autre moyen technique)

---

## 1. Règles de calcul (logique pure, testée)

- ✅ 11 manches ; manche `r` (0 à 10) : `r+3` cartes en main, atout = `3,4,5,6,7,8,9,10,V,D,R`
- ✅ Valeur des cartes : 3–10 = valeur, V = 11, D = 12, R = 13, atout = 20, joker = 50
- ✅ Partie terminée : 11 manches jouées OU arrêtée plus tôt (`ended`)
- ✅ Totaux, classement avec ex æquo (rang = 1 + nombre de joueurs strictement meilleurs)
- ✅ Meneurs = tous les joueurs au plus petit total ; « X gagne » / « X & Y gagnent »
- ✅ Distributeur de la manche `r` = joueur `r mod n` (dans l'ordre de jeu)
- ✅ **Scores réalistes** : ensemble des scores atteignables avec au plus `r+3` cartes
  (valeurs 3–13 sauf l'atout de la manche, atout 20, joker 50 ; stock : 10 exemplaires
  par valeur, 6 jokers) ; score impossible refusé avec « le plus proche »
- ✅ Un score déjà enregistré mais impossible n'est pas bloqué tant qu'on ne le modifie pas
- ✅ Une manche n'est valide que si tous les scores sont saisis ET au moins un joueur à 0
- ✅ Statistiques d'une partie : total, moyenne / manche, pire manche, sorties (manches à 0),
  plus gros score (joueur + manche), plus de sorties, écart 1er–dernier
- ✅ Statistiques par joueur (toutes parties terminées) : parties, % victoires, pts / partie,
  meilleur score, victoires, manches à 0, adversaire le plus fréquent
- ✅ Statistiques de groupe : uniquement les parties terminées jouées avec **exactement**
  les membres du groupe ; tri victoires ▸ taux ▸ parties jouées
- ✅ Pluriels par langue (fr/pt : ≤1 singulier ; zh/ja : invariable ; pl : 3 formes ; autres : =1)

## 2. Accueil

- ✅ En-tête : couronne aux 5 couleurs, « Les 5 Rois », accroche, les 5 symboles ♠ ♣ ♦ ♥ ★
- ✅ Bouton réglages ⚙
- ✅ « + Nouvelle partie »
- ✅ Section repliable « En cours » (ouverte par défaut) avec compteur
  - ✅ Carte par partie : avatars (5 max + « +n »), date ou étiquette « Exemple »,
    titre ou « Manche n sur 11 », meneur(s) ou « Aucune manche jouée », atout, barre de progression
  - ✅ Message si aucune partie en cours
- ✅ « Parties terminées » + nombre
- ✅ « Liste des joueurs » + nombre + 4 avatars
- ✅ « Règles et cartes »

## 3. Règles et cartes (écran, et panneau ouvrable depuis une partie 📖)

- ✅ Onglets Règles / Cartes
- ✅ Règles : 8 points (but, distribution, atout, tour, combinaisons, sortie, dernier tour, fin)
- ✅ Cartes : valeur des cartes (3–10, V, D, R, atout 20, joker 50) ; les 5 couleurs (×22 chacune,
  joker ×6) ; tableau des 11 manches (n° manche, nombre de cartes, atout)

## 4. Parties terminées (historique)

- ✅ Tri du plus récent au plus ancien ; nombre de parties
- ✅ Ligne : avatar du gagnant, titre ou « Partie du <date> », couronne + gagnant(s),
  date si titre, nombre de joueurs, « arrêtée manche n », étiquette « Exemple », score gagnant
- ✅ Affichage par paquets de 60, bouton « Afficher n parties de plus »
- ✅ Message si vide

## 5. Joueurs et groupes

- ✅ Groupes : liste (avatars, nom, nombre de joueurs), « + Nouveau groupe », aide si aucun
- ✅ Joueurs : liste (avatar, nom, nombre de parties), toucher = modifier, « + Ajouter un joueur »
- ✅ **Fiche groupe** : avatars, joueurs · parties, ✎ modifier, « Lancer une partie avec ce groupe »,
  statistiques par joueur (voir §1) ou message « pas encore de statistiques »
- ✅ **Panneau groupe** (nouveau / modifier) : nom (24 car., « Groupe n » par défaut),
  sélection des joueurs, avertissement au-delà de 7, au moins 2 joueurs,
  suppression avec confirmation en 2 temps
- ✅ Supprimer un joueur le retire des groupes ; un groupe réduit à moins de 2 joueurs disparaît

## 6. Fiche joueur (panneau)

- ✅ Aperçu de l'avatar (initiale + symbole de couleur, ou photo)
- ↔ 📱 Prendre une photo / Choisir une image / Retirer la photo
- ↔ 📱 Recadrage carré de la photo (déplacer + zoom), photo réduite (160 px, JPEG)
- ✅ Statistiques du joueur (toutes parties) ou « pas encore de statistiques »
- ✅ Nom (16 caractères max, obligatoire)
- ✅ Couleur : 10 pastilles (5 couleurs de cartes + rose, orange, vert, cyan, ardoise)
- 📱 Sélecteur libre : aperçu avec le nom, carré saturation/luminosité, curseur de teinte (°)
- ✅ Couleurs récentes (10 dernières couleurs libres choisies)
- ✅ Enregistrer : met à jour le joueur ET ses parties (nom, photo, couleur)
- ✅ Supprimer ce joueur (confirmation en 2 temps) ; Annuler

## 7. Nouvelle partie

- ✅ Explication (2 joueurs min., l'ordre de sélection = ordre de jeu, le 1er distribue)
- ✅ Avertissement au-delà de 7 joueurs (sans limite bloquante)
- ✅ Titre facultatif (40 caractères)
- ✅ Groupes : un toucher remplit la sélection
- ✅ Joueurs : puces sélectionnables avec numéro d'ordre, ✎ modifier, × retirer de la liste
- ✅ Ajouter un joueur (16 car.) : créé ET sélectionné ; le texte tapé survit aux rafraîchissements
- ✅ Ordre de jeu : liste numérotée, étiquette « Distribue » sur le 1er, ↑ ↓, « Mélanger »
- ✅ « Enregistrer ce groupe » à partir de la sélection
- ✅ Bouton « Lancer la partie » (désactivé avec « Choisis au moins 2 joueurs »)

## 8. Partie

- ✅ En-tête : ← accueil, titre ou « Partie du … », date · joueurs · « exemple », 📖 règles, ⋯ menu
- ✅ Menu ⋯ : renommer (40 car.), annuler la dernière manche, terminer maintenant
  (pas si 11 manches), supprimer (confirmation en 2 temps) ; se ferme en touchant ailleurs
- ✅ Bandeau manche : grande carte d'atout, « Manche n sur 11 », « Atout : les … »,
  « n cartes · X distribue », 11 pastilles d'avancement
- ✅ Bandeau victoire si terminée : couronne, gagnant(s), « avec n points », « arrêtée à la manche n »
- ✅ Onglet **Classement** : rang, avatar, couronne du meneur, « Distribue »,
  « Sorti manche n » ou « +p manche n », total ; message avant la 1re manche
- ✅ Onglet **Tableau** : 11 lignes (atout + n°), colonnes joueurs, 0 mis en valeur,
  ligne en cours touchable pour saisir, ligne Total, aide pour corriger
- ✅ Onglet **Stats** : graphique des points cumulés (une courbe par joueur à sa couleur,
  échelle par 40), légende, tableau Total / Moy. / Pire / Sorties, 3 chiffres clés
- ✅ Boutons bas : « Corriger la manche n » + « Saisir la manche n+1 » ;
  partie finie : « Accueil » + « Revanche » (mêmes joueurs à jour, même titre)
- 📱 Garder l'écran allumé pendant une partie (si réglage activé)

## 9. Saisie d'une manche (panneau)

- ✅ Titre « Manche n · atout … » ou « Corriger la manche n »
- ✅ « ← Corriger la manche n-1 » depuis une saisie, puis retour à la saisie en cours
- ✅ Une ligne par joueur : avatar, nom, champ numérique (3 chiffres), ligne dépliable
- ✅ Touches cartes : 3…10, V, D, R (sauf la valeur atout), atout 20, joker ★ 50,
  avec le nombre de chaque carte posée ; « ↶ Retour » (dernière carte), « Effacer », « 0 pt »
- ✅ Limites : au plus `r+3` cartes par joueur ; stock total par valeur (10, jokers 6)
- ✅ Résumé : « n × valeur », « n saisi », « n/max cartes · complet »
- ✅ Taper un nombre remplace les cartes ; cartes + nombre tapé s'additionnent (max 999)
- ✅ Message : scores manquants (avec pluriel), personne à 0, score impossible, tout est bon
- ✅ Corriger une manche reprend le détail des cartes déjà saisies
- ✅ Enregistrer : toast « Manche n enregistrée » + **Annuler** ; dernière manche → célébration
- ✅ Annuler la dernière manche : toast + **Rétablir** ; toasts 7 s

## 10. Célébration de victoire

- ✅ Podium (3 joueurs et plus) : marches 2-1-3 animées, couronne sur le(s) gagnant(s), scores
- ✅ Moins de 3 joueurs : gagnant(s) en grand
- ✅ Titre « X gagne », « avec n points », bouton Fermer (ou toucher l'écran / retour)
- ✅ Pluie de 100 symboles ♠ ♣ ♦ ♥ ★ aux couleurs des cartes
- 📱 Vibration de victoire ; désactivable dans les réglages

## 11. Réglages

- ✅ Thème : Système / Clair / Sombre (palettes claire et sombre de la v71)
- ✅ Langue : 8 langues (English, 中文, Español, Français, Português, 日本語, Deutsch, Polski),
  langue du téléphone par défaut, français en secours
- ✅ Taille du texte : Très petite, Petite, Normale, Grande, Très grande (×0,8 → ×1,25)
- 📱 Confort : garder l'écran allumé, vibrations (cartes, validation), animation de victoire
- ✅ « Non disponible sur cet appareil » si une fonction manque

## 12. Données

- ✅ Tout est enregistré sur le téléphone, automatiquement, à chaque action
- ✅ « Mémoire pleine » signalé une seule fois si l'enregistrement échoue
- ✅ Premier lancement : appli **vide** (décision du propriétaire, 07/12/2026 : pas de joueurs
  ni de parties d'exemple, contrairement à la v71 ; l'étiquette « Exemple » reste gérée)
- ✅ Aucune limite au nombre de joueurs, de parties ou de groupes
- ✅ Pas de bouton de remise à zéro des données ; pas de groupe créé automatiquement

## 13. Apparence et accessibilité

- ✅ Polices Fredoka (titres) et DM Sans (texte) ; chiffres à chasse fixe
- ✅ Couleurs des 5 couleurs de cartes + or pour la couronne / le meneur
- ✅ Libellés d'accessibilité (lecteur d'écran) traduits
- ↔ 📱 Bouton retour d'Android = « Retour » / fermer le panneau ouvert (remplace la touche Échap)

## 14. Propre à l'app Android (en plus de la v71)

- ✅ Écran « À propos », bandeau TEST (mise à jour intégrée par GitHub retirée le 09/12/2026 : les mises à jour passent par Google Play)
- ✅ Accès à « À propos » depuis les réglages
