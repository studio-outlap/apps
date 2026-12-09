# Les 5 Rois — inventaire des fonctionnalités (référence : version HTML v71)

Liste de contrôle de la réécriture React Native. **Tout ce qui est ici existe dans la v71
et doit exister dans l'app.** Une case n'est cochée que lorsque la fonctionnalité est faite
ET vérifiée. Copie de la v71 : hors dépôt, dans la sauvegarde du propriétaire.

Vérification (reconstruction de décembre 2026), en fin de ligne : **test** = test
automatique (`npm run check`) ; **capture** = capture d'écran identique au pixel près à
la TEST n°13 ; **aperçu** = essayé en cliquant dans la version web d'aperçu ;
**téléphone** = à vérifier sur le téléphone.

Légende : ✅ fait et vérifié · 📱 fait, à vérifier sur le téléphone (n'existe pas dans le navigateur de test) · ⬜ à faire · ↔ adapté au téléphone (même fonction, autre moyen technique)

---

## 1. Règles de calcul (logique pure, testée)

- ✅ 11 manches ; manche `r` (0 à 10) : `r+3` cartes en main, atout = `3,4,5,6,7,8,9,10,V,D,R` · vérif : test
- ✅ Valeur des cartes : 3–10 = valeur, V = 11, D = 12, R = 13, atout = 20, joker = 50 · vérif : test
- ✅ Partie terminée : 11 manches jouées OU arrêtée plus tôt (`ended`) · vérif : test
- ✅ Totaux, classement avec ex æquo (rang = 1 + nombre de joueurs strictement meilleurs) · vérif : test
- ✅ Meneurs = tous les joueurs au plus petit total ; « X gagne » / « X & Y gagnent » · vérif : test
- ✅ Distributeur de la manche `r` = joueur `r mod n` (dans l'ordre de jeu) · vérif : test
- ✅ **Scores réalistes** : ensemble des scores atteignables avec au plus `r+3` cartes
  (valeurs 3–13 sauf l'atout de la manche, atout 20, joker 50 ; stock : 10 exemplaires
  par valeur, 6 jokers) ; score impossible refusé avec « le plus proche » · vérif : test
- ✅ Un score déjà enregistré mais impossible n'est pas bloqué tant qu'on ne le modifie pas · vérif : test
- ✅ Une manche n'est valide que si tous les scores sont saisis ET au moins un joueur à 0 · vérif : test
- ✅ Statistiques d'une partie : total, moyenne / manche, pire manche, sorties (manches à 0),
  plus gros score (joueur + manche), plus de sorties, écart 1er–dernier · vérif : test
- ✅ Statistiques par joueur (toutes parties terminées) : parties, % victoires, pts / partie,
  meilleur score, victoires, manches à 0, adversaire le plus fréquent · vérif : test
- ✅ Statistiques de groupe : uniquement les parties terminées jouées avec **exactement**
  les membres du groupe ; tri victoires ▸ taux ▸ parties jouées · vérif : test
- ✅ Pluriels par langue (fr/pt : ≤1 singulier ; zh/ja : invariable ; pl : 3 formes ; autres : =1) · vérif : test

## 2. Accueil

- ✅ En-tête : couronne aux 5 couleurs, « Les 5 Rois », accroche, les 5 symboles ♠ ♣ ♦ ♥ ★ · vérif : capture
- ✅ Bouton réglages ⚙ · vérif : capture
- ✅ « + Nouvelle partie » · vérif : capture
- ✅ Section repliable « En cours » (ouverte par défaut) avec compteur · vérif : capture
  - ✅ Carte par partie : avatars (5 max + « +n »), date ou étiquette « Exemple »,
    titre ou « Manche n sur 11 », meneur(s) ou « Aucune manche jouée », atout, barre de progression · vérif : capture
  - ✅ Message si aucune partie en cours · vérif : capture
- ✅ « Parties terminées » + nombre · vérif : capture
- ✅ « Liste des joueurs » + nombre + 4 avatars · vérif : capture
- ✅ « Règles et cartes » · vérif : capture

## 3. Règles et cartes (écran, et panneau ouvrable depuis une partie 📖)

- ✅ Onglets Règles / Cartes · vérif : capture
- ✅ Règles : 8 points (but, distribution, atout, tour, combinaisons, sortie, dernier tour, fin) · vérif : capture
- ✅ Cartes : valeur des cartes (3–10, V, D, R, atout 20, joker 50) ; les 5 couleurs (×22 chacune,
  joker ×6) ; tableau des 11 manches (n° manche, nombre de cartes, atout) · vérif : capture

## 4. Parties terminées (historique)

- ✅ Tri du plus récent au plus ancien ; nombre de parties · vérif : capture
- ✅ Ligne : avatar du gagnant, titre ou « Partie du <date> », couronne + gagnant(s),
  date si titre, nombre de joueurs, « arrêtée manche n », étiquette « Exemple », score gagnant · vérif : capture
- ✅ Affichage par paquets de 60, bouton « Afficher n parties de plus » · vérif : capture
- ✅ Message si vide · vérif : capture

## 5. Joueurs et groupes

- ✅ Groupes : liste (avatars, nom, nombre de joueurs), « + Nouveau groupe », aide si aucun · vérif : capture
- ✅ Joueurs : liste (avatar, nom, nombre de parties), toucher = modifier, « + Ajouter un joueur » · vérif : capture
- ✅ **Fiche groupe** : avatars, joueurs · parties, ✎ modifier, « Lancer une partie avec ce groupe »,
  statistiques par joueur (voir §1) ou message « pas encore de statistiques » · vérif : capture
- ✅ **Panneau groupe** (nouveau / modifier) : nom (24 car., « Groupe n » par défaut),
  sélection des joueurs, avertissement au-delà de 7, au moins 2 joueurs,
  suppression avec confirmation en 2 temps · vérif : capture + aperçu
- ✅ Supprimer un joueur le retire des groupes ; un groupe réduit à moins de 2 joueurs disparaît · vérif : test

## 6. Fiche joueur (panneau)

- ✅ Aperçu de l'avatar (initiale + symbole de couleur, ou photo) · vérif : capture
- ↔ 📱 Prendre une photo / Choisir une image / Retirer la photo · vérif : téléphone
- ↔ 📱 Recadrage carré de la photo (déplacer + zoom), photo réduite (160 px, JPEG) · vérif : téléphone
- ✅ Statistiques du joueur (toutes parties) ou « pas encore de statistiques » · vérif : capture
- ✅ Nom (16 caractères max, obligatoire) · vérif : capture
- ✅ Couleur : 10 pastilles (5 couleurs de cartes + rose, orange, vert, cyan, ardoise) · vérif : capture
- 📱 Sélecteur libre : aperçu avec le nom, carré saturation/luminosité, curseur de teinte (°) · vérif : téléphone
- ✅ Couleurs récentes (10 dernières couleurs libres choisies) · vérif : test
- ✅ Enregistrer : met à jour le joueur ET ses parties (nom, photo, couleur) · vérif : test
- ✅ Supprimer ce joueur (confirmation en 2 temps) ; Annuler · vérif : aperçu

## 7. Nouvelle partie

- ✅ Explication (2 joueurs min., l'ordre de sélection = ordre de jeu, le 1er distribue) · vérif : capture
- ✅ Avertissement au-delà de 7 joueurs (sans limite bloquante) · vérif : capture
- ✅ Titre facultatif (40 caractères) · vérif : capture
- ✅ Groupes : un toucher remplit la sélection · vérif : capture
- ✅ Joueurs : puces sélectionnables avec numéro d'ordre, ✎ modifier, × retirer de la liste · vérif : capture
- ✅ Ajouter un joueur (16 car.) : créé ET sélectionné ; le texte tapé survit aux rafraîchissements · vérif : test (partie de bout en bout)
- ✅ Ordre de jeu : liste numérotée, étiquette « Distribue » sur le 1er, ↑ ↓, « Mélanger » · vérif : capture
- ✅ « Enregistrer ce groupe » à partir de la sélection · vérif : capture
- ✅ Bouton « Lancer la partie » (désactivé avec « Choisis au moins 2 joueurs ») · vérif : test (partie de bout en bout)

## 8. Partie

- ✅ En-tête : ← accueil, titre ou « Partie du … », date · joueurs · « exemple », 📖 règles, ⋯ menu · vérif : capture
- ✅ Menu ⋯ : renommer (40 car.), annuler la dernière manche, terminer maintenant
  (pas si 11 manches), supprimer (confirmation en 2 temps) ; se ferme en touchant ailleurs · vérif : aperçu
- ✅ Bandeau manche : grande carte d'atout, « Manche n sur 11 », « Atout : les … »,
  « n cartes · X distribue », 11 pastilles d'avancement · vérif : capture
- ✅ Bandeau victoire si terminée : couronne, gagnant(s), « avec n points », « arrêtée à la manche n » · vérif : capture
- ✅ Onglet **Classement** : rang, avatar, couronne du meneur, « Distribue »,
  « Sorti manche n » ou « +p manche n », total ; message avant la 1re manche · vérif : capture
- ✅ Onglet **Tableau** : 11 lignes (atout + n°), colonnes joueurs, 0 mis en valeur,
  ligne en cours touchable pour saisir, ligne Total, aide pour corriger · vérif : capture
- ✅ Onglet **Stats** : graphique des points cumulés (une courbe par joueur à sa couleur,
  échelle par 40), légende, tableau Total / Moy. / Pire / Sorties, 3 chiffres clés · vérif : capture
- ✅ Boutons bas : « Corriger la manche n » + « Saisir la manche n+1 » ;
  partie finie : « Accueil » + « Revanche » (mêmes joueurs à jour, même titre) · vérif : aperçu
- 📱 Garder l'écran allumé pendant une partie (si réglage activé) · vérif : téléphone

## 9. Saisie d'une manche (panneau)

- ✅ Titre « Manche n · atout … » ou « Corriger la manche n » · vérif : test + capture
- ✅ « ← Corriger la manche n-1 » depuis une saisie, puis retour à la saisie en cours · vérif : test + capture
- ✅ Une ligne par joueur : avatar, nom, champ numérique (3 chiffres), ligne dépliable · vérif : test + capture
- ✅ Touches cartes : 3…10, V, D, R (sauf la valeur atout), atout 20, joker ★ 50,
  avec le nombre de chaque carte posée ; « ↶ Retour » (dernière carte), « Effacer », « 0 pt » · vérif : test + capture
- ✅ Limites : au plus `r+3` cartes par joueur ; stock total par valeur (10, jokers 6) · vérif : test + capture
- ✅ Résumé : « n × valeur », « n saisi », « n/max cartes · complet » · vérif : test + capture
- ✅ Taper un nombre remplace les cartes ; cartes + nombre tapé s'additionnent (max 999) · vérif : test + capture
- ✅ Message : scores manquants (avec pluriel), personne à 0, score impossible, tout est bon · vérif : test (partie de bout en bout)
- ✅ Corriger une manche reprend le détail des cartes déjà saisies · vérif : test + capture
- ✅ Enregistrer : aucun message (demande du propriétaire ; « Annuler la dernière manche »
  reste dans le menu ⋯) ; dernière manche → célébration · vérif : test + capture
- ✅ Annuler la dernière manche : toast + **Rétablir** ; toasts 7 s · vérif : aperçu

## 10. Célébration de victoire

- ✅ Podium (3 joueurs et plus) : marches 2-1-3 animées, couronne sur le(s) gagnant(s), scores · vérif : aperçu
- ✅ Moins de 3 joueurs : gagnant(s) en grand · vérif : à revoir sur le téléphone
- ✅ Titre « X gagne », « avec n points », bouton Fermer (ou toucher l'écran / retour) · vérif : aperçu
- ✅ Pluie de 100 symboles ♠ ♣ ♦ ♥ ★ aux couleurs des cartes · vérif : aperçu
- 📱 Vibration de victoire ; désactivable dans les réglages · vérif : téléphone

## 11. Réglages

- ✅ Thème : Système / Clair / Sombre (palettes claire et sombre de la v71) · vérif : capture
- ✅ Langue : 8 langues (English, 中文, Español, Français, Português, 日本語, Deutsch, Polski),
  langue du téléphone par défaut, français en secours · vérif : test + capture
- ✅ Taille du texte : Très petite, Petite, Normale, Grande, Très grande (×0,8 → ×1,25) · vérif : capture
- 📱 Confort : garder l'écran allumé, vibrations (cartes, validation), animation de victoire · vérif : téléphone
- ✅ « Non disponible sur cet appareil » si une fonction manque · vérif : téléphone

## 12. Données

- ✅ Tout est enregistré sur le téléphone, automatiquement, à chaque action · vérif : test
- ✅ « Mémoire pleine » signalé une seule fois si l'enregistrement échoue · vérif : test
- ✅ Premier lancement : appli **vide** (décision du propriétaire, 07/12/2026 : pas de joueurs
  ni de parties d'exemple, contrairement à la v71 ; l'étiquette « Exemple » reste gérée) · vérif : test
- ✅ Aucune limite au nombre de joueurs, de parties ou de groupes · vérif : test (taille des données)
- ✅ Pas de bouton de remise à zéro des données ; pas de groupe créé automatiquement · vérif : capture

## 13. Apparence et accessibilité

- ✅ Polices Fredoka (titres) et DM Sans (texte) ; chiffres à chasse fixe · vérif : capture
- ✅ Couleurs des 5 couleurs de cartes + or pour la couronne / le meneur · vérif : capture
- ✅ Libellés d'accessibilité (lecteur d'écran) traduits · vérif : test
- ↔ 📱 Bouton retour d'Android = « Retour » / fermer le panneau ouvert (remplace la touche Échap) · vérif : téléphone

## 14. Propre à l'app Android (en plus de la v71)

- ✅ Écran « À propos », bandeau TEST (mise à jour intégrée par GitHub retirée le 09/12/2026 : les mises à jour passent par Google Play) · vérif : test + téléphone
- ✅ Accès à « À propos » depuis les réglages · vérif : capture + test
