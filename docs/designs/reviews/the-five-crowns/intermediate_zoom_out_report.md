# Étape 8 — Zoom Out intermédiaire (version 3)

Contexte suffisant : OUI (affirmations vérifiées dans le code). La plupart des constats précédents
sont résolus ; D5 et le tableau des risques sont justifiés.

| # | Gravité | Constat | Proposition |
|---|---|---|---|
| Z1 | Majeur | `ScoringProvider` réintroduit les réglages « au cas où » refusés en étape 5 ; `Player.suit` reste propre au jeu de toute façon ; `resolveColor` existe déjà de façon générique. | Garder la frontière du dossier, mais laisser `scoring/` importer **un seul** fichier de l'app autorisé (`src/game/scoring-config.ts` : constantes, couronne, symbole, rappels de navigation). Fournisseur seulement le jour du déplacement en `packages/scoring`. |
| Z2 | Majeur | Le tableau « rien d'autre » ne dit pas comment `scoring/` accède au magasin de données. | « core expose `useStore<T>()` ; scoring utilise `T extends ScoringData` ». |
| Z3 | Majeur | Le module de mise à jour GitHub ne peut plus rien livrer (APK plus jointes aux TEST, promotion arrêtée, prochaine version famille = Play). Le garder coûte un adaptateur de thème, l'ancien type, deux montages, un appel réseau. | Proposer au propriétaire de le retirer (avec `REQUEST_INSTALL_PACKAGES`) dès maintenant, avant la tranche 1 (décision D8). Rend D7 option B moins coûteuse. L'adaptateur existe déjà : `coreTheme()`. |
| Z4 | Majeur | La tranche 1 supprime `src/ui/theme.ts`, encore utilisé par 11 fichiers jusqu'aux tranches 2–4 (et qui contient les jetons de cartes). | Le garder comme simple relais jusqu'en 2.5, ou dire où vont les jetons en tranche 1 ; garder `useApp()` comme façade sur core jusqu'à la tranche 4. |
| Z5 | Mineur | D6 : 3 options pour un choix à 2 (maintenant ou juste après) ; risque comportemental quasi nul (seuls les joueurs supprimés gardent une photo différente). | Deux options. |
| Z6 | Mineur | D5 (dans la reconstruction) et D6 (à part) suivent des logiques opposées. | Expliquer : D5 va dans le magasin réécrit de toute façon. |
| Z7 | Mineur | La limite de ≈ 2 Mo vient de `CursorWindow` d'Android, pas de `config.gradle`. | Corriger la citation. |
| Z8 | Mineur | Encore des listes détaillées (clés de traduction, noms de fichiers, défauts). | Renvoyer aux fichiers et aux tests. |
| Z9 | Mineur | `persist.test.ts` porté deux fois (1.5 puis 3.2). | Une seule fois. |
| Z10 | Mineur | Vérification par tranche uniquement web (pas de modules natifs). | Le dire dans G6. |
| Z11 | Mineur | Ligne de risque « données qui cachent autre chose » faible. | Peut être retirée. |
