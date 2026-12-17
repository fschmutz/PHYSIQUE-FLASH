# Changelog

## Non publié

- Dépôt aligné sur le modèle maison `ScaleMeNow/GITHUB-TEMPLATE` : CI (dont `npm test`), garde d'attribution,
  `pre-commit`, wiki dans `wiki/`, captures dans `docs/screenshots/`.

## 2026.12.14.2

- Le prénom n'est plus gardé sur l'appareil (l'ancienne clé est effacée au chargement) ; les records ne sont
  plus rangés par prénom, et aucun prénom n'est écrit en dur dans la page ou les énoncés.

Couverture complète du programme officiel de physique-chimie du collège (**6ème, 5ème, 4ème, 3ème**), conforme
aux programmes applicables en année scolaire **2026–2027** :

- **6ème (Cycle 3 — Sciences et technologie, BO n° 25 du 22 juin 2023)** : 7 chapitres — Trajectoires, Vitesse,
  Conversions, Masse et volume (76 items), États et mélanges (`c6-matiere`, 30 items), Énergie et conversions
  (`c6-energie`, 30 items), Signaux et information (`c6-signaux`, 30 items).
- **5ème (Cycle 4 — Physique-chimie, BO n° 31 du 30 juillet 2020 + repères éduscol)** : 4 chapitres — États,
  mélanges et masse (`c5-matiere`, 30 items + générateur), Mouvement et vitesse (`c5-mouvement`, 30 items +
  générateur `v = d / t`), Circuits électriques (`c5-elec`, 30 items), Lumière et son (`c5-signaux`, 30 items).
- **4ème (Cycle 4 — Physique-chimie, BO n° 31 du 30 juillet 2020 + repères éduscol)** : 4 chapitres — Masse
  volumique, atomes et réactions (`c4-matiere`, 30 items + générateur `ρ = m / V`), Interactions et forces
  (`c4-mouvement`, 30 items + générateur), Loi d'Ohm et lois des circuits (`c4-elec`, 30 items + générateur
  `U = R × I`), Vitesse du son et de la lumière (`c4-signaux`, 30 items + générateur `d = v × t` / écho).
- **3ème (Cycle 4 — Physique-chimie, BO n° 31 du 30 juillet 2020 + repères éduscol)** : 4 chapitres — Atomes,
  ions, pH et réactions acide-métal (`c3-matiere`, 30 items + générateur atomes/ions), Poids, gravitation et
  forces (`c3-mouvement`, 30 items + générateur `P = m × g`), Puissance, énergie et `Ec` (`c3-energie`, 30 items
  + générateur `P = U × I`, `E = P × t`, `Ec = ½ m v²`), Ondes, fréquences et télécommunications (`c3-signaux`,
  30 items).
- **Sélecteur de classe (6e / 5e / 4e / 3e)** persisté en `localStorage`, chapitres affichés par niveau,
  `Mélange` borné à la classe choisie, records séparés par classe/chapitre/difficulté ; les records d'avant le
  sélecteur sont repris en 6ème.
- Registre `SOURCES` étendu (`js/sources.js`) reliant chaque question à son niveau (`grade`) et à sa ligne
  officielle du BO ; vérification stricte dans `test/sources.test.mjs` et cohérence numérique indépendante dans
  `test/college.test.mjs`. Cache hors ligne passé en `physique-flash-v3`.

## 2026.12.14.1

Ajout du chapitre 6ème **Masse et volume** (`masvol`, 76 questions réparties en 8 sous-thèmes) et du registre
des sources (`SOURCES`) vérifié par `test/sources.test.mjs`.

- **Superposition & cocktail arc-en-ciel** (`cours-chap2-act2`) : critère de superposition de deux liquides non
  miscibles *pour un même volume*, pièges de sens (au-dessus / au-dessous, plus / moins lourd), pièges à
  volumes différents, expérience éthanol/huile et remises en ordre bas → haut et haut → bas.
- **Proportionnalité & m/V** (`cours-chap2-proportionnalite`) : tableau de la grenadine, pièges anti-addition
  (+115 au lieu de m ÷ V), calcul de `m / V` en g/mL (avec tolérance décimale virgule ou point), tableaux de
  proportionnalité et comparaison de liquides de volumes différents.
- **Programme cycle 3** (`bo-cycle3-matiere`) : masse vs volume et unités (g, kg, mg ; mL, cL, L, cm³),
  conversions, lecture d'éprouvette graduée au bas du ménisque (schémas SVG inline), balance et touche Tare,
  miscible / non miscible, et volume d'un solide par déplacement d'eau.
- Correction affichée étape par étape après chaque réponse (avec pause du chrono sur une erreur pour lire
  l'explication), puis rappel dans le récapitulatif de fin de manche. Cache hors ligne passé en
  `physique-flash-v2`.

## 2026.10.04.1

Première version. Trois entraînements tirés des deux fiches de 6ème : les trajectoires à Marseille, la vitesse
au stade Vélodrome, et les conversions à savoir par cœur.

`traj` ne se joue qu'au doigt. Un énoncé décrit une situation — le ferry qui traverse tout droit, une nacelle
de la grande roue de Borély, les goélands au-dessus du Vieux-Port, le tram qui descend l'avenue puis tourne au
rond-point — et les quatre mouvements du cours deviennent des boutons mélangés. Le pavé numérique et
l'afficheur s'effacent, un seul tap compte, la question se verrouille dès le premier. Les autres formes
suivent : donner la trajectoire d'un mouvement, nommer le mouvement d'une trajectoire, retrouver la bonne
situation, trouver l'intrus, et les définitions de la fiche.

`vitesse` pose `V = d / t` dans les trois sens. La distance et la durée sont choisies pour que le quotient
tombe juste, en m/s comme en km/h ; à partir du palier 3 la durée s'affiche en minutes et il faut la convertir
avant de diviser. S'y ajoutent les questions où le choix *est* la question : quelle opération, quelle unité,
ce que veut dire `126 km/h`, laquelle de deux vitesses va le plus vite quand l'une est en km/h et l'autre en
m/s, et ce qu'il faut mesurer avec quoi.

`conv` est la colonne de droite de la fiche, celle marquée *apprendre par cœur* : km → m (×1000), h → s
(×3600), min → s (×60), les retours par division, les minutes en heures (0,25 / 0,5 / 0,75) et, au palier 4,
km/h ↔ m/s (÷ 3,6).

Côté borne : manches de 45 s, 60 s ou 2 min, trois niveaux, cinq paliers qui montent avec les séries,
multiplicateurs ×2 et ×3, secondes perdues sur une erreur, récap par famille avec les énoncés ratés et les
réponses attendues, et **Rejouer les erreurs** qui repasse exactement les questions manquées. Records locaux
par joueur et par mode. Rien n'est envoyé : pas de compte, pas de réseau, polices du système, CSP
`default-src 'self'`.
