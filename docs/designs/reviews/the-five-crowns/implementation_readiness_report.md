# Étape 9 — Prêt à coder ? (plan d'implémentation, version 3)

## Relecteur « style »

| # | Gravité | Constat |
|---|---|---|
| Y1 | Majeur | « Les 7 tests portés » : le plan n'en porte que 6 ; `app-config.test.ts` n'est jamais cité. |
| Y2 | Majeur | Revue de PR : `code-review` est « non utilisé » selon CLAUDE.md §7, et `security-guidance` n'est pas une étape de relecture (CLAUDE.md demande `/security-review`) ; « ce qui est important » n'est pas défini. |
| Y3 | Majeur | `strings.json`, `Home.tsx`, `form.tsx`… cités sans dossier : ambigu. |
| Y4 | Majeur | Libellés « Créer » / « Réécrire » incohérents pour un même type de changement. |
| Y5 | Majeur | « Artefact de la PR » : n'existe pas ; dire où vivent les captures de référence et combien de temps. |
| Y6 | Majeur | « Après la fusion » : dans quelle branche ? Qui écrit la liste des changements par rapport à la 1.0.2, et où ? |
| Y7 | Majeur | Point 0.1 : trois livrables dans une phrase. |
| Y8–Y16 | Mineur | « Proprement » invérifiable ; phrase inutile ; « petite fonction » ; répétitions (check par tranche, `doctor` déjà dans `check`, règle de suppression) ; titres sans contenu (2.5, 2.6, 3.5, 4.5) ; test d'imports sans exemple ; suffixe anglais du titre (gardé : l'outil egm s'en sert) ; mention « Drafted with EGM » (gardée : demandée par egm). |
