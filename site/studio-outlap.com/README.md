# Site studio-outlap.com

Pages publiques des apps, servies par un **Worker Cloudflare** (`worker.js`, sans dépendance) :

| Adresse | Contenu |
|---|---|
| https://studio-outlap.com/the-five-crowns/confidentialite | Politique de confidentialité de The Five Crowns (français) — **adresse à donner à Google Play** |
| https://studio-outlap.com/the-five-crowns/privacy | La même en anglais |

Les pages n'ont ni script, ni cookie, ni statistique de visite. Le test `test/worker.test.ts`
(lancé par `npm run check`) vérifie les adresses, le contenu essentiel et les protections.

## Mettre en ligne (ou mettre à jour) — à faire par le propriétaire

Le DNS de `studio-outlap.com` est déjà chez Cloudflare.

1. Ouvrir https://dash.cloudflare.com, puis **Workers et Pages** (ou « Compute »).
2. **Première fois seulement** : **Créer** → **Worker** → modèle « Hello World »,
   nom **`studio-outlap-site`** → **Déployer**.
3. Ouvrir le Worker `studio-outlap-site` → **Modifier le code**. Tout sélectionner, effacer,
   puis coller le contenu de `site/studio-outlap.com/worker.js` (sur GitHub : bouton « Copy raw
   file »). Cliquer sur **Déployer**.
4. **Première fois seulement** : onglet **Paramètres → Domaines et routes → Ajouter** :
   - si `studio-outlap.com` n'a encore **aucun site** (dans **DNS**, aucun enregistrement A, AAAA
     ou CNAME nommé `studio-outlap.com`) : **Domaine personnalisé** → `studio-outlap.com`.
     Cloudflare crée lui-même l'enregistrement DNS et le certificat HTTPS (quelques minutes) ;
   - si un site existe déjà sur `studio-outlap.com` : **Route** → `studio-outlap.com/the-five-crowns*`,
     zone `studio-outlap.com`. Le reste du site n'est pas touché.
5. Ouvrir https://studio-outlap.com/the-five-crowns/confidentialite pour vérifier.

Pour une mise à jour du texte : modifier `worker.js` (et la date « dernière mise à jour »),
puis refaire l'étape 3.
