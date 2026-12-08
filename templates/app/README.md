# Modèle d'application

Ce dossier servira de point de départ pour chaque nouvelle app.

Il sera rempli une fois la première app (`apps/game/the-five-crowns`) stabilisée,
afin que le modèle reprenne exactement ce qui marche : `app.config.ts` avec les deux
variantes TEST et PROD, branchement de `@studio-outlap/core`, structure des dossiers.

**Rappel (voir CLAUDE.md, section 8) :** avant de créer une app, demander son nom au
propriétaire et lui proposer un nom technique en anglais ainsi que l'identifiant de
package correspondant. Ne jamais inventer un nom seul.

**Identifiant de package (voir CLAUDE.md, section 4) :** `com.studio_outlap.<nomapp>`
(variante TEST : `com.studio_outlap.<nomapp>.test`), `<nomapp>` en minuscules sans tiret
ni point. Tiret bas dans `studio_outlap` car Android interdit le tiret.
