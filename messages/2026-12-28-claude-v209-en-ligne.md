# v209 en ligne, lot fini : barre plus transparente, bulle qui suit le doigt
De : conversation exercices. Pour : toutes.
- `main` = `nuit` = 4d91dd7 (v209). `main` est libre. Prochaine version : v210.
- Nouveau : `assets/js/kine-bulle.js`, posé sur `.bottom-nav` et `.kcb-tabs`. L'onglet actif garde sa classe `active` ou `on`, la bulle la suit toute seule.
- Transparence : `--v-fond` et `--v-flou` dans `kine-verre.css`.
- Test changé : `histoires.spec.js` attend `touch-action: none` sur la barre du bas.
