# Captures d'écran de Les 5 Rois

- `ref/` : 34 captures de la TEST n°13 (commit 9a105ff), avant la reconstruction :
  16 écrans en clair et en sombre (français), plus l'accueil et la partie en allemand,
  texte « Très grande ». Données affichées : `test/fixtures/state-ref.json`.
- Reconstruction (tranches 1 à 5, décembre 2026) : après chaque tranche, les 34 captures
  ont été refaites et comparées au pixel près. Résultat : **0 différence**. Elles ne sont
  pas recopiées ici (elles seraient identiques aux fichiers de `ref/`).

Refaire la comparaison :

```bash
node scripts/screens.mjs --out /tmp/captures
```

```bash
python3 scripts/compare-screens.py docs/designs/captures/the-five-crowns/ref /tmp/captures
```
