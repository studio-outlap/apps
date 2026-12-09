# Étape 7 — Revue critique (partie fonctionnelle, lignes 1–422)

## Relecteur « structure » (standard feature-spec)

| # | Gravité | Constat | Correction proposée |
|---|---|---|---|
| S1 | Majeur | Pas de section « Risques et limites » : les risques (régression, perte de données, limite de taille AsyncStorage, contournement de la règle d'imports, contrôle photos/couleurs, noms de réglages réservés) sont dispersés. | Ajouter une section « Risques et limites » : risque, impact, parade. |
| S2 | Majeur | Rejets attribués au propriétaire sans lien (alternatives A et D). | Citer la source ou formuler le rejet comme un compromis technique. |
| S3 | Majeur | Le plan est écrit comme si D1/D2 étaient décidés. | Ligne « Décision : … » sous chaque D, ou sections marquées conditionnelles. |
| S4 | Majeur | « Ressources » et « Améliorations futures » en H3 orphelins sous les exigences non fonctionnelles. | Les passer en H2 ou les grouper en « Annexes ». |
| S5 | Mineur | Alternatives C, D, E sans avantages/inconvénients. | Même gabarit pour les cinq. |
| S6 | Mineur | D3, D4 construits autrement que D1, D2. | Même forme. |
| S7 | Mineur | Renvois imprécis (« voir Exigences », « voir « Traductions » »). | Noms exacts de titres. |
| S8 | Mineur | Chemins écrits de deux façons. | Annoncer la convention. |
| S9 | Mineur | Le tableau Écrans ne couvre pas §13–§14 de FONCTIONNALITES.md. | Tableau complet. |
| S10 | Mineur | « CUJ » jamais expliqué. | Le développer une fois. |
| S11 | Mineur | Deux « références » (v71 et TEST n°13). | Une phrase de lien. |
| S12 | Mineur | Séparateurs irréguliers. | Uniformiser. |

## Relecteur « style »

Aucun bloquant. Problèmes principaux : termes à double sens, affirmations plus fortes que leurs preuves,
jargon dans les parties que le propriétaire doit lire.

| # | Gravité | Constat |
|---|---|---|
| T1 | Majeur | « Étape » désigne à la fois une étape de la revue egm et une étape du projet (étape 4 = Google Play) ; aucune n'est définie. |
| T2 | Majeur | « TEST n°13 validée » : dans CLAUDE.md, « valider » veut dire passer en prod. Écrire « testée ». |
| T3 | Majeur | « Même APK » contredit « taille à ±5 % ». |
| T4 | Majeur | Compatibilité avec la 1.0.2 affirmée mais non vérifiée ; « vérifié » au passé pour un test à écrire ; la TEST s'installe à côté de la PROD, pas par-dessus. |
| T5 | Majeur | « PR vers develop » : CLAUDE.md dit que le projet n'utilise pas de PR. Exception à expliquer (demandée par le propriétaire), ainsi que « git revert ». |
| T6 | Majeur | Alternative D : « rejeté par l'auteur et demandé par le propriétaire » dit le contraire de ce qui est voulu. |
| T7 | Majeur | « Rien n'est réutilisable » et « n'arrive jamais » sont exagérés. |
| T8 | Majeur | « Pas de démarrage plus lent » : rien n'est mesurable. |
| T9 | Majeur | Limite d'AsyncStorage citée sans chiffre ni seuil d'action. |
| T10 | Majeur | Jargon dans « Décisions du propriétaire » (import, ESLint, dépendances, transitions natives…) ; dire ce que le propriétaire verra. D3/D4 pas au même format que D1/D2. |
| T11–T27 | Mineur | Statut « étape 5 egm » obscur ; « v71 » non expliquée ; « 3 000 lignes » sans source ; « propre » subjectif ; 7 fichiers de tests non listés ; « quelques heures » non étayé ; CUJ ; « simples » ; numérotation des manches (0–10 / 1–11) ; « réellement » ; « au plus ~250 » ; termes de développeur ; « Raison du rejet : rejeté par » ; « sont simples » ; « 8 joueurs dont 8 » ; mise à jour GitHub répétée 4 fois ; « 36 Mo » sans source. |
