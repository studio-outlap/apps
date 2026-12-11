# Fiches Google Play de The Five Crowns

Tout ce qu'il faut pour remplir la **fiche Play Store** des deux apps de la Play Console :

| App dans la Play Console | Identifiant | Textes | Icône et image de présentation |
|---|---|---|---|
| The Five Crowns (PROD) | `com.studio_outlap.thefivecrowns` | [`fiche-prod.md`](fiche-prod.md) | `images/prod/` |
| The Five Crowns DEV | `com.studio_outlap.thefivecrowns.test` | [`fiche-dev.md`](fiche-dev.md) | `images/dev/` (bandeau « DEV ») |

Les **captures d'écran** sont les mêmes pour les deux apps : `images/captures/fr/` et
`images/captures/en/` (7 par langue, 1080 × 1920).

Remplir la fiche ne publie rien : la PROD reste vide tant qu'aucune version n'y est envoyée,
ce qui demande l'accord explicite du propriétaire (CLAUDE.md §6).

## Envoi automatique (workflow « Fiches Play Store »)

Le workflow `.github/workflows/play-listing.yml` envoie ces fichiers à Google Play par l'API
sans aucune clé (Workload Identity Federation ; mise en route et droits du compte de service :
CLAUDE.md §12) :

- **DEV** : tout seul, quand un fichier de ce dossier change sur `develop`. Tant que la variable
  GitHub `PLAY_FICHES_DEV_ENVOI` ne vaut pas `oui`, il fait seulement un **essai à blanc** :
  il lit la fiche en ligne et affiche les différences, sans rien écrire.
- **PROD** : de la même façon, avec sa propre variable `PLAY_FICHES_PROD_ENVOI` : tant qu'elle
  ne vaut pas `oui`, **essai à blanc** seulement. Fiche seulement : jamais de version.

Le résultat (fiche actuelle, différences, vérification finale) s'affiche dans le résumé du
passage du workflow, onglet Actions. La méthode à la main ci-dessous reste valable si besoin.

## Fichiers

| Élément demandé par Google | Exigence de Google | Fichier |
|---|---|---|
| Nom de l'app | 30 caractères max | bloc « Nom » de la fiche |
| Description courte | 80 caractères max | bloc « Description courte » |
| Description complète | 4 000 caractères max | bloc « Description complète » |
| Icône de l'app | PNG 32 bits, 512 × 512 | `images/<prod ou dev>/icone-512.png` |
| Image de présentation | PNG ou JPEG, 1024 × 500 | `images/<prod ou dev>/presentation-fr.png` (et `-en`) |
| Captures d'écran (téléphone) | 2 à 8, PNG ou JPEG, 9:16 | `images/captures/fr/*.png` (et `en`) |

## Remplir une fiche à la main, étape par étape

À faire une fois pour **The Five Crowns DEV**, puis une fois pour **The Five Crowns**.

1. **Télécharger les images** : sur GitHub, ouvre chaque fichier du dossier `images/`
   puis clique sur le bouton de téléchargement (flèche vers le bas, en haut à droite).
2. Dans la Play Console, choisis l'app, puis dans le menu de gauche :
   **Développer la clientèle → Présence sur le Play Store → Fiches Play Store**, puis la fiche
   principale (ou, plus simple : la tâche « Configurer une fiche Play Store » du tableau de bord).
3. **Français** (langue par défaut, fr-FR) :
   - colle le **Nom**, la **Description courte** et la **Description complète**
     de la fiche (`fiche-dev.md` ou `fiche-prod.md`, partie « Français ») ;
   - **Icône de l'app** : `icone-512.png` ;
   - **Image de présentation** : `presentation-fr.png` ;
   - **Captures d'écran du téléphone** : les 7 fichiers de `images/captures/fr/`, dans
     l'ordre des numéros.
   - Laisse vides la vidéo et les captures pour tablette et Chromebook (facultatives).
4. Clique sur **Enregistrer**.
5. **Anglais** : en haut de la page, **Gérer les traductions → Ajouter vos propres
   traductions**, coche **Anglais (États-Unis) – en-US**, puis remplis la version anglaise
   avec la partie « English » de la fiche, `presentation-en.png` et les captures de
   `images/captures/en/`. L'icône ne se traduit pas : c'est la même. **Enregistrer**.

## Refaire les images

Si l'app change d'aspect, les images se refabriquent avec la commande (à lancer par
Claude Code, Playwright est installé dans son environnement) :

```bash
node scripts/play-store-images.mjs
```

Elle utilise la version web d'aperçu de l'app, avec des joueurs d'exemple (Léa, Hugo, Zoé,
Malo, Inès : aucune vraie personne). Les icônes viennent de `assets/icon.png`, avec le
bandeau « DEV » du même rouge que le bandeau « TEST » de l'icône de la variante TEST.

Le test `test/play-store.test.ts` vérifie les longueurs des textes, les dimensions des images
et que la fiche DEV ne diffère de la PROD que par « DEV » et la phrase du début.

Si l'app change de fonctionnalités, mets aussi à jour les descriptions : elles doivent rester
vraies (Google peut refuser une fiche trompeuse). Idem pour la vie privée : si l'app se met
à collecter quoi que ce soit, il faut changer la description, la politique de confidentialité
et la « Sécurité des données » (CLAUDE.md §12).
