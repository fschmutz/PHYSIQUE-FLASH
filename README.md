<div align="center">

# Physique Flash

**60 secondes. Physique-chimie du collège, de la 6ème à la 3ème.**

Arcade de physique-chimie collège dans le navigateur. Rien n'est envoyé.

</div>

Borne d'arcade, petite sœur de [calcul-flash](https://github.com/fschmutz/calcul-flash). Prénom, puis
classe / entraînement / niveau / durée. Manche chronométrée, séries à multiplicateur, récap de fin de manche,
**Rejouer les erreurs** qui repasse exactement les questions ratées. Tout en français, tout hors ligne.

Trajectoires et Vitesse (6ème) viennent des deux fiches du Collège Provence : *Activité 1 — Les trajectoires à Marseille*
et *Activité 2 — Vitesse lors d'un match au stade Vélodrome*. Un cran au-dessus de la fiche : c'est de
l'entraînement, pas une recopie.

## Screenshots

| Classe et entraînement | Une question avec schéma | Le pavé numérique | Fin de manche |
|---|---|---|---|
| <img src="docs/screenshots/setup.png" alt="Écran de choix : la classe, puis les entraînements de la 6ème" width="200"> | <img src="docs/screenshots/question.png" alt="Une question de Masse et volume avec le verre de liquides superposés" width="200"> | <img src="docs/screenshots/pave.png" alt="Une question de 3ème sur l'énergie, réponse tapée au pavé numérique" width="200"> | <img src="docs/screenshots/recap.png" alt="Récap de fin de manche : score, réussite, étiquettes de la manche" width="200"> |

Les captures sont prises sans prénom, dans Chromium à 390 × 844.

## Programme

| Classe | Programme en vigueur en 2026-2027 | Entraînements |
| --- | --- | --- |
| 6ème | Cycle 3, Sciences et technologie : BO n° 25 du 22 juin 2023 (arrêté du 15 juin 2023, NOR MENE2314101A) | Trajectoires, Vitesse, Conversions (fiches du Collège Provence), Masse et volume, États et mélanges, Énergie, Signaux et circuits |
| 5ème | Cycle 4, Physique-chimie : BO n° 31 du 30 juillet 2020 | Matière et états, Mouvement et vitesse, Circuits, Lumière et son |
| 4ème | idem | Masse volumique et atomes, Interactions et forces, Intensité, tension et loi d'Ohm, Son et lumière |
| 3ème | idem | Atomes, ions et pH, Poids et énergie cinétique, Puissance et énergie, Ondes et information |

Le programme du cycle 4 est écrit pour le cycle entier : la répartition par classe suit, à titre indicatif,
l'*Aide à la construction d'une progression en physique-chimie au cycle 4* (éduscol). Le nouveau programme de
sciences du cycle 3 (BO n° 24 du 11 juin 2026) ne s'applique en 6ème qu'à la rentrée 2027. Chaque question porte
sa source (`js/sources.js`), vérifiée par `test/sources.test.mjs`.

Chaque classe a aussi son **Mélange**, borné à ses propres chapitres. Trois niveaux (Tranquille / la classe /
Expert), cinq paliers qui montent avec les séries, manches de 45 s, 60 s ou 2 min. Réponses au pavé (la virgule
vaut le point), en QCM ou en remise en ordre ; une erreur affiche le corrigé, quand la question en a un, avant la question suivante.

## Vie privée

Pas de compte, pas de réseau, pas d'analytics, pas de police distante. Seuls la classe choisie et les records de
l'appareil vont dans `localStorage`. Le prénom se tape à chaque visite et n'est jamais gardé
(`test/no-stored-name.test.mjs` nomme chaque écriture permise). La CSP est `default-src 'self'`. Les polices sont celles du système.

## En local

```bash
python3 -m http.server 8080
# http://localhost:8080
```

```bash
npm test   # node --test "test/*.test.mjs"
```

Les tests vérifient les générateurs sans navigateur : chaque réponse tapée est recalculée à partir de
l'énoncé affiché par une table de conversion écrite séparément (`test/expected.mjs`), chaque QCM a exactement
une bonne option, et aucun énoncé ne se répète dans la fenêtre de mémoire du distributeur.

## GitHub Pages

Site statique servi depuis la racine de `main`, comme `calcul-flash` : pas de build, pas de workflow, juste
`.nojekyll`. La page ne sera en ligne qu'après fusion, et une fois Pages activé sur le dépôt
(*Settings → Pages → Deploy from a branch → `main` / `/`*).

Si la page semble vieille après une mise à jour, touchez **Recharger la dernière version** en bas : le service
worker garde sinon l'ancienne version.

## Dépôt

Créé depuis le modèle maison `ScaleMeNow/GITHUB-TEMPLATE` : les fichiers communautaires, le wiki dans `wiki/`
(seule surface de documentation), la CI (`.github/workflows/ci.yml`, dont le job `game tests` lance `npm test`) et
les crochets `pre-commit`. Les règles pour les assistants sont dans [AGENTS.md](AGENTS.md).

## Licence

MIT. Copyright (c) 2026 [Falco Schmutz](https://github.com/fschmutz).
