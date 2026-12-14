# Changelog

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
