# Cabinet des 6 sources

**Lien :** https://passcool17.github.io/cabinet-des-6-sources/
**Version :** 1.0.7 (cache SW `cabinet-des-6-sources-1.0.7`) · **État :** v1.0.6 (garde de démarrage : rechargement automatique une fois si l’appli reste sur « Chargement… », puis message + « Réessayer ») ; En attente du test de Testeur QA. Avant : v1.0.4 (corrections QA liens : P2 pastille de retour, P3 planche visée ; en attente du retest QA) ; v1.0.3 (= v1.0.2 + vibration seulement après un premier toucher, plus d’avertissement console quand un lien profond ouvre une fiche ; liens entre applis, en attente du QA complet) ; v1.0.1 publiée après l'échec QA de la v1.0.0 (0 P1, 2 P2, 8 P3) ; en attente du retest de Testeur QA.

Cabinet de curiosités neutre, pensé pour le Samsung Galaxy S20 FE (412×915) et lisible par un ado de 14 ans. Ton respectueux et factuel : chaque source est montrée telle qu'elle est, avec son lien direct ; les idées de la vidéo restent dans des blocs « Note sur la vidéo » avec horodatage. À chacun de juger.

## v1.0.7 : pastille « Retour au Cabinet des 6 sources »
- `js/liens.js` recopié depuis l’Arbre des 32 Chemins 1.0.10 (ece9ed6) : `retourTxt()` contracte « à le » en « au » et « à les » en « aux ». `js/liens.js` est de nouveau identique dans les 3 applis. `tests/liens.mjs` : texte attendu adapté (les vérifications propres au Cabinet, v1.0.4, sont gardées).
- Manifeste : pas de champ `id` ; l’identifiant par défaut est `start_url` (`./`), résolu en /cabinet-des-6-sources/. Pas le bug `"id": "./"` de l’Arbre.
- Go de Pascal le 15 déc. 2026 à 8 h 41 (heure de Toronto) : « Go, corrige les deux ».

## Fonctions
- **Cabinet** : 6 fiches, filtres (Cartes, Livres et gravures, Texte religieux, Vidéo), recherche instantanée sans accents (titres, extraits, dates, lieux), pastilles « Vue » et « Signet ».
- **Découvrir** : parcours découverte en 5 étapes (vieille carte, gravure de 1729, livre de science ancien, texte religieux, vidéo vs sources) avec barre de progression sauvegardée, pastilles de glossaire (gravure, sud en haut, tartre du vin, airain, domaine public, source primaire, mappemonde), 5 cartes de rappel avec retour immédiat.
- **Carte 1450** : schéma SVG local de la mappemonde de Fra Mauro, sud en haut (0°) ↔ nord en haut (180°) avec ressort, rotation au doigt et curseur 0-359°, rose des vents, 6 repères cliquables (Tartaria, Venise, Méditerranée, Jérusalem, Indes, Océan périphérique) sans chevauchement, défi « trouve Tartaria, Venise, Jérusalem » avec série et record.
- **Chronologie** : 1450 → 1558 → 1658 → 1729 (t. 2, t. 3) → 1830 → 1854 → 2019 ; chaque date ouvre la fiche.
- **Carnet** : X/6 vues, signets, notes personnelles (hors ligne), progression du parcours, tableau « Sources et méthode », lien Portail PassCool.
- Fiches en tiroir du bas : « En clair », glossaire, fiche historique, extraits vérifiés + traduction libre, encadré de vérification, Note sur la vidéo, lien direct, note perso, Précédente/Suivante. Glisser vers le bas (poignée, ou corps en haut) pour fermer ; glisser à gauche/droite pour changer de fiche.
- Kit 2b : icônes SVG locales (trait 1.75), 0 émoji, ressorts CSS + View Transitions, prefers-reduced-motion respecté, `navigator.vibrate?.(10)`, thème clair/sombre mémorisé, PWA hors ligne, 0 requête externe.



## v1.0.6 : rechargement automatique si l’appli reste sur « Chargement… »
- Garde de démarrage intégrée dans `index.html` (go de Pascal, 14 déc. 2026, 20 h 02, heure de Toronto). `js/app.js` pose `window.__appBooted = true` à la fin de son démarrage. Si l’appli n’a pas démarré après 8 s, ou si un script est en erreur (404, réseau), la page se recharge **une seule fois** avec `?v=<horodatage>` ; un drapeau sessionStorage (`cab6.bootReload`) empêche toute boucle. Si elle n’a toujours pas démarré, message « L’application n’a pas pu démarrer » + bouton « Réessayer » (52 px, focus posé dessus, role=alert, clair et sombre). Après un démarrage réussi : drapeau effacé et `?v=<horodatage>` retiré par history.replaceState, lien profond conservé. Si sessionStorage est bloqué, pas de rechargement automatique : message direct.
- controllerchange : si un ancien service worker contrôlait la page et que l’appli n’a pas démarré (cas P3a, 1.0.4 empoisonné), la réparation est tentée tout de suite au lieu d’attendre 8 s. Même drapeau, donc pas de boucle avec la garde.
- Service worker : fichiers de base cherchés avec cache: 'reload' à l’installation (déjà le cas) ; aucune réponse vide (0 octet) ou non ok n’est mise en cache ; une entrée vide ou en erreur dans le cache est ignorée et le fichier est redemandé au réseau (cache: 'reload'). Une installation ratée supprime son cache partiel (P3b).
- Tests : `node /workspace/qa/cabinet-des-6-sources/guard106.mjs [URL]` et `node /workspace/qa/cabinet-des-6-sources/upgrade106.mjs`.

## v1.0.5 : cache vidé après les fichiers vides servis par Pages
- VERSION 1.0.5 (sw.js et js/app.js) : le nouveau cache remplace celui de la 1.0.4, qui pouvait garder js/app.js et js/icons.js vides (0 octet) et bloquer l’appli sur « Chargement… ». Le service worker ne met plus en cache un .js/.css/.json vide, et l’installation échoue (l’ancien service worker reste) si un fichier de base est vide.

## v1.0.4 : corrections QA des liens (1 P2, 1 P3)
- P2 : quand un lien ouvre une fiche sur une planche, la pastille « ← Retour à … » est maintenant dans la barre fixe du haut de la fiche, visible et touchable à l’arrivée sans remonter. La pastille fixe derrière la fiche est cachée tant qu’une fiche est ouverte. Un clic à la souris sur la pastille marche aussi (la capture du pointeur de la barre ne s’applique plus à la pastille).
- P3 : la planche visée garde une mise en avant nette (bordure 2 px, fond teinté, halo) tant que la fiche est ouverte, avec une brève pulsation (2 fois), aucune si mouvement réduit.
- Tests : tests/liens.mjs vérifie à chaque arrivée dans le Cabinet que la pastille est dans la zone visible, reçoit le toucher (elementFromPoint) et ramène à l’origine ; pour une planche, mise en avant avec contraste ≥ 3:1 et pulsation ; arrivées sombres et mouvement réduit.

## v1.0.2 : liens avec l’Arbre des 32 Chemins et Géométrie sacrée, planches des tomes 2 et 3
- Fiches galerie-t2 et galerie-t3 : « Planches à voir (titres du catalogue Gallica) » : t. 2 vues 23, 30, 32-35, 48 ; t. 3 vues 14 (à 16), 41, 46-52. Titres recopiés des légendes Gallica sauvegardées (/workspace/recherche-nouvelle-app-sources/gallica-btv1b105097570.html et g43.html), écrits « planche intitulée « … » », images non regardées ; lien direct vers chaque vue.
- Liens profonds : `#/cabinet/galerie-t2/vue-35` (fiche + planche surlignée), `#/cabinet/della-porta`, `#/carte/jerusalem`. Constellation dans le Carnet.
- **Liens entre applis** (go de Pascal, 13 déc. 2026, 13 h 39, heure de Toronto) : fichiers communs `liens.json` (12 liens affichés sur 14 ; AC5 et AG5 masqués, voir `masques`), `js/liens.js` et `liens.css`, copies identiques dans les 3 dépôts (Arbre des 32 Chemins, Cabinet des 6 sources, Géométrie sacrée) ; à modifier partout à la fois. Source : /workspace/liens-3-applis/carte-liens.md.
- Section « Liens avec les autres applis » : puce avec icône SVG locale de l’appli cible, titre court, étiquette (Établi / Tradition ésotérique / Rapprochement moderne). Toucher : tiroir du bas (raison pour 14 ans, prudence, sources, « Ouvrir dans … »), vibration légère, ressort, glisser vers le bas pour fermer, mouvement réduit respecté.
- Liens profonds `#/<vue>/<élément>` et `?de=<appli>&retour=<élément>` : pastille « Retour à … » (fixe sous l’en-tête, et en haut d’une fiche ouverte par lien). Pied de page « Constellation des 3 applis ».
- Test : `node tests/liens.mjs` (racine http://localhost:38790/ = /workspace/apps servi par `python3 -m http.server 38790`) ou `node tests/liens.mjs https://passcool17.github.io/` : chaque lien dans les deux sens, tiroir, retour, constellation, 0 erreur, 0 requête externe, 0 débordement 412×915 clair/sombre.
- Faible : hors ligne, un lien vers une autre appli ne marche que si cette appli a déjà été ouverte une fois. Titres des planches Gallica connus par le catalogue seulement, images non regardées.

## Sources et honnêteté
| # | Source | Lien | Vérification |
|---|---|---|---|
| 1 | Fra Mauro, mappemonde 1450, repro Santarém 1854 | https://searchworks.stanford.edu/view/rj936rb9983 | Notice MODS relue (purl.stanford.edu/rj936rb9983.mods). Image Stanford non copiée : schéma local. |
| 2 | Della Porta, *Natural Magick* (1658) | https://archive.org/details/naturalmagickbyj00port | Livre 19 chap. 1 et « Salt of Tartar » (livre 6) relus dans `/workspace/recherche-nouvelle-app-sources/nm1658.txt`. PDF celticearthspirit.co.uk : 404. |
| 3 | Van der Aa, *Galerie agréable du monde* t. 3 (1729) | Gallica btv1b10509743s f43 | Notice relue (`g43.html`). **Planche f43 non vérifiée** (403 Cloudflare depuis la box). |
| 4 | Van der Aa, t. 2 (1729) | Gallica btv1b105097570 f29 | Notice relue via copie Wayback. **Planche f29 non vérifiée**. |
| 5 | Livre de Mormon (1830) | PDF officiel media.ldscdn.org | 1 Néphi 16:10, Alma 37:38, Jacob 7:3-4 relus dans `bom-raw.txt`. Traductions libres. |
| 6 | Mind Unveiled, vidéo 2019 (58:15) | https://youtu.be/79_2SqfVH_U | Horodatages tirés de `/workspace/recherche-arbre32-video/transcript-79_2SqfVH_U.txt`. Le livre de gravures feuilleté de 0:00 à 6:57 n'est pas nommé : lien avec van der Aa non vérifié. |

Correction faite au brief : la notice Stanford dit que le sud en haut est *inhabituel* pour les cartes européennes médiévales ; l'app le dit ainsi (et cite al-Idrissi pour le monde islamique).

## Tests
`python3 -m http.server 38540` puis `node tests/e2e.mjs` (local) ou `node tests/e2e.mjs https://passcool17.github.io/cabinet-des-6-sources/` (en ligne). Captures : `shots/` (en ligne : `shots/live/`).

## Faible / pas testé
- La carte est un schéma simplifié (formes approximatives), pas une copie de l'original.
- Pas testé : vrai S20 FE, installation PWA réelle, TalkBack, grand texte système, iOS.
- Planches Gallica f43 et f29 à regarder à la main.

## Prochaines étapes
- Test de Testeur QA · jeux & apps.
- Carte du Portail PassCool (apps.json) après le test.

## v1.0.1 (corrections QA v1.0.0)
- P2 #1 : placement des étiquettes de la carte refait (mesure réelle getBBox, positions proches du point, toujours dans le SVG). Testé tous les 5° de 0 à 355°.
- P2 #2 : bannière du défi placée dans le flux au-dessus de la carte, texte sur plusieurs lignes sans troncature.
- P3 : espaces insécables dans 3 messages ; focus rendu à l'élément déclencheur à la fermeture d'une fiche ; carte limitée à 250 px de haut en paysage ; contraste du bouton principal et du « 6 » du logo en clair ; lien « Carte 1450 » de Découvrir agrandi ; « carte orientée sud en haut ».
- Non corrigés : P3 texte système 150 % (titre d'en-tête coupé), P3 mise à jour visible au 2e rechargement, P3 barre d'onglets étirée sur bureau.
