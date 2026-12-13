/* Cabinet des 6 sources : données vérifiées. Chaque extrait vient d'un fichier local relu (voir README, « Méthode »). */
const fix = (s) => s.replace(/ :/g, '\u00A0:').replace(/ ([;!?»])/g, '\u202F$1').replace(/« /g, '«\u00A0');
const deep = (o) => typeof o === 'string' ? fix(o) : Array.isArray(o) ? o.map(deep) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === 'url' || k === 'id' ? v : deep(v)])) : o;

export const VIDEO_URL = 'https://youtu.be/79_2SqfVH_U';
export const CATS = [
  { id: 'tous', label: 'Tout' },
  { id: 'carte', label: 'Cartes' },
  { id: 'livre', label: 'Livres et gravures' },
  { id: 'religion', label: 'Texte religieux' },
  { id: 'video', label: 'Vidéo' },
];

export const SOURCES = deep([
  {
    id: 'fra-mauro', icon: 'globe', cat: 'carte', type: 'Carte', year: '1450', yearSort: 1450,
    title: 'Mappemonde de Fra Mauro',
    sub: 'Carte du monde de 1450, reproduction du vicomte de Santarém (1854)',
    creator: 'Fra Mauro, cosmographe vénitien ; reproduction : vicomte de Santarém',
    place: 'Venise (original) ; Paris (reproduction de 1854)',
    teaser: 'Un monde rond, le sud en haut, l’océan tout autour.',
    fiche: [
      'Fra Mauro, moine cosmographe de Venise, achève vers 1450 une grande carte circulaire du monde connu. Le titre de la reproduction précise qu’elle fut dressée « par ordre d’Alphonse V, roi de Portugal ».',
      'La carte est orientée avec le sud en haut : l’océan Indien en haut à gauche, la Méditerranée au centre droit. La fiche de Stanford note que c’est inhabituel pour les cartes européennes médiévales. On trouve aussi le sud en haut dans plusieurs cartes du monde islamique, comme celle d’al-Idrissi (1154).',
      'En 1854, le vicomte de Santarém publie la carte en 6 planches, « de la grandeur de l’original avec toutes les légendes ». C’est cette reproduction (250 × 214 cm) que conserve la David Rumsey Map Collection à Stanford.',
      'Le mot Tartaria (Tartarie) est, chez les géographes européens du Moyen Âge au XIXe siècle, un nom de région : les vastes terres d’Asie centrale et du Nord associées aux Mongols, appelés « Tartares ».',
    ],
    excerpts: [
      { ref: 'Notice Stanford rj936rb9983 (titre de la planche 5)', en: 'Mappemonde dressée en 1450, par Fra Mauro cosmographe Vénitien. Par ordre d’Alphonse V, roi de Portugal. Publiée pour la première fois de la grandeur de l’original avec toutes les légendes par le Vicomte de Santarem, 1854.', fr: '(Titre original en français, accents rétablis.)' },
      { ref: 'Notice Stanford rj936rb9983 (note)', en: 'Unusual for medieval European maps, it is oriented with South at the top (Indian Ocean, top left; Mediterranean, right center).', fr: 'Fait inhabituel pour les cartes européennes médiévales, elle est orientée avec le sud en haut (océan Indien en haut à gauche, Méditerranée au centre droit).' },
    ],
    verify: { level: 'ok', text: 'Notice Stanford relue en entier (format MODS, purl.stanford.edu). L’image de Stanford n’est pas copiée : la carte de l’onglet « Carte 1450 » est un schéma local simplifié.' },
    video: [
      { t: '18:43', text: 'L’auteur montre « une des plus anciennes cartes » trouvées en ligne ; la carte n’est pas nommée dans la transcription.' },
      { t: '19:18', text: 'Il dit que la carte est « à l’envers » et y repère l’Inde, la Russie et l’Europe.' },
      { t: '20:25', text: 'Il relie la carte à la Tartaria et aux grandes villes qu’il y voit.' },
    ],
    links: [{ url: 'https://searchworks.stanford.edu/view/rj936rb9983', label: 'Notice Stanford SearchWorks rj936rb9983' }],
  },
  {
    id: 'della-porta', icon: 'book', cat: 'livre', type: 'Livre', year: '1558 / 1658', yearSort: 1558,
    title: 'Natural Magick, Giambattista della Porta',
    sub: 'Magia naturalis (1558), édition anglaise de 1658',
    creator: 'Giambattista della Porta (vers 1535-1615)',
    place: 'Naples (1558) ; Londres (1658, Thomas Young et Samuel Speed)',
    teaser: 'Un colosse de laiton qui sonne au vent, et des tuyaux qui portent la voix.',
    fiche: [
      'Le Napolitain Giambattista della Porta publie Magia naturalis en 1558, en 4 livres. L’édition augmentée en 20 livres paraît en 1589 ; sa traduction anglaise, Natural Magick, est imprimée à Londres en 1658.',
      'Le livre 19, « Concerning Wind-Instruments » (les instruments à vent), s’ouvre sur le chapitre 1 : « Whether material Statues may speak by any Artificial way » (une statue peut-elle parler par un moyen artificiel ?).',
      'Della Porta y rapporte, par ouï-dire (« I have read »), un colosse de laiton placé sur un haut pilier, dont le vent faisait sonner une trompette. Il décrit ensuite des tuyaux de plomb très longs qui transportent la voix, qu’il dit avoir essayés.',
      'Dans ce texte de 1658, le mot « Tartar » apparaît 33 fois (recherche dans le texte numérisé). Dans les passages relus, il désigne le tartre de vin : le dépôt des tonneaux, utilisé comme ingrédient de recettes. Le chapitre 1 du livre 19 ne parle pas de la Tartaria.',
    ],
    excerpts: [
      { ref: 'Livre 19, chap. 1 (éd. 1658)', en: 'I have read that in some Cities there was a Colossus of Brass, placed on a mighty high Pillar, which in violent tempests of wind from the nether parts, received a great blast, that was carried from the mouth to a Trumpet, that it blew strongly, or else sounded some other Instrument.', fr: 'J’ai lu que dans certaines villes il y avait un colosse de laiton, placé sur un très haut pilier, qui, dans les violentes tempêtes de vent venues d’en bas, recevait un grand souffle porté de la bouche à une trompette, si bien qu’elle sonnait fort, ou faisait sonner quelque autre instrument.' },
      { ref: 'Livre 19, chap. 1 (éd. 1658)', en: 'If any man shall make leaden Pipes exceeding long, two or three hundred paces long (as I have tried) and shall speak in them some or many words, they will be carried true through those Pipes, and be heard at the other end.', fr: 'Si l’on fait des tuyaux de plomb très longs, de deux ou trois cents pas (comme je l’ai essayé), et qu’on y prononce quelques mots ou beaucoup, ils seront portés fidèlement par ces tuyaux et entendus à l’autre bout.' },
      { ref: 'Livre 19, chap. 1 (éd. 1658)', en: 'I am now upon trial of it.', fr: 'Je suis en train d’en faire l’essai.' },
      { ref: 'Livre 6, « How to make Salt of Tartar »', en: 'Take the lees of old wine, and dry it carefully; it is commonly called Tartar.', fr: 'Prenez la lie de vieux vin et faites-la sécher avec soin ; on l’appelle communément tartre.' },
    ],
    verify: { level: 'ok', text: 'Extraits relus dans le texte numérisé par Internet Archive (éd. 1658, notice naturalmagickbyj00port). L’ancien PDF de celticearthspirit.co.uk ne répond plus (erreur 404). Orthographe modernisée (le « ſ » long devient « s »).' },
    video: [
      { t: '30:34', text: 'L’auteur présente Natural Magick, « by John Baptista », et dit que le livre parle aussi de la Tartaria.' },
      { t: '31:09', text: 'Il décrit un appareil de laiton qui envoyait du son dans la ville, comme une trompette prenant le vent.' },
      { t: '54:16', text: 'Il revient sur cet appareil sonore du livre.' },
    ],
    links: [
      { url: 'https://archive.org/details/naturalmagickbyj00port', label: 'Internet Archive : Natural Magick (1658)' },
    ],
  },
  {
    id: 'galerie-t3', icon: 'image', cat: 'livre', type: 'Gravures', year: '1729', yearSort: 1729.2,
    title: 'La galerie agréable du monde, tome 3',
    sub: 'Tome troisième d’Arabie, Terre Sainte, Natolie et Assyrie',
    creator: 'Pieter van der Aa, graveur et éditeur',
    place: 'Leyde, 1729',
    teaser: 'Cartes et gravures du Proche-Orient, domaine public.',
    fiche: [
      'La galerie agréable du monde est un vaste recueil de cartes et de gravures publié à Leyde par l’éditeur Pieter van der Aa. Le titre annonce des estampes « dessinées sur les lieux » et gravées par Luyken, Mulder, Goerée, Baptist, Stopendaal et d’autres.',
      'Ce volume est le « Tome troisième d’Arabie, Terre Sainte, Natolie & Assyrie », daté de 1729. Gallica le classe « Proche-Orient » et « Arabie », domaine public (74 vues ; BnF, Estampes et photographie, PET FOL-VX-111).',
    ],
    excerpts: [
      { ref: 'Notice Gallica btv1b10509743s', en: 'Tome troisième d’Arabie, Terre Sainte, Natolie & Assyrie / Pieter vander AA. (Leide), 1729.', fr: '(Titre original en français.)' },
    ],
    verify: { level: 'partial', text: 'Planche f43 non vérifiée automatiquement (accès direct sur Gallica). La notice du volume a été relue ; le contenu exact de la vue 43 ne l’a pas été. Ouvrez-la directement sur Gallica.' },
    video: [
      { t: '0:00', text: 'L’auteur feuillette un recueil de gravures anciennes (« les débuts des alphabets »). Le livre n’est pas nommé dans la transcription ; le lien avec ce tome n’est pas vérifié.' },
      { t: '2:16', text: 'Il commente une page sur la Syrie et les Phéniciens.' },
      { t: '5:48', text: 'Il commente une représentation du Temple de Salomon.' },
    ],
    links: [{ url: 'https://gallica.bnf.fr/ark:/12148/btv1b10509743s/f43.planchecontact.r=description%20de%20la%20pologne%20prusse', label: 'Gallica : tome 3, vue 43' }],
  },
  {
    id: 'galerie-t2', icon: 'image', cat: 'livre', type: 'Gravures', year: '1729', yearSort: 1729.1,
    title: 'La galerie agréable du monde, tome 2',
    sub: 'Tome second d’Arabie, Terre Sainte, Natolie et Assyrie',
    creator: 'Pieter van der Aa, graveur et éditeur',
    place: 'Leyde, 1729',
    teaser: 'Le volume précédent du même ensemble, vues topographiques.',
    fiche: [
      'Même ouvrage que le tome 3 : le recueil de Pieter van der Aa, publié à Leyde.',
      'Ce volume est le « Tome second d’Arabie, Terre Sainte, Natolie & Assyrie », daté de 1729. Gallica le classe « Proche-Orient », « Arabie » et « Vues topographiques », domaine public.',
    ],
    excerpts: [
      { ref: 'Notice Gallica btv1b105097570', en: 'Tome second d’Arabie, Terre Sainte, Natolie & Assyrie / Pieter vander AA. 1729.', fr: '(Titre original en français.)' },
    ],
    verify: { level: 'partial', text: 'Planche f29 non vérifiée automatiquement (accès direct sur Gallica). La notice a été relue dans une copie archivée (Wayback Machine, juin 2025) ; le contenu exact de la vue 29 ne l’a pas été.' },
    video: [
      { t: '0:34', text: 'L’auteur dit que la plupart des alphabets montrés viennent des Phéniciens. Le livre feuilleté n’est pas nommé ; le lien avec ce tome n’est pas vérifié.' },
    ],
    links: [{ url: 'https://gallica.bnf.fr/ark:/12148/btv1b105097570/f29.planchecontact.r=description%20de%20la%20pologne%20prusse', label: 'Gallica : tome 2, vue 29' }],
  },
  {
    id: 'mormon', icon: 'compass', cat: 'religion', type: 'Texte religieux', year: '1830', yearSort: 1830,
    title: 'Le Livre de Mormon',
    sub: 'Le Liahona (1 Néphi 16:10, Alma 37:38) et Shérem (Jacob 7:3-4)',
    creator: 'Publié par Joseph Smith ; texte sacré de l’Église de Jésus-Christ des Saints des Derniers Jours',
    place: 'Palmyra, État de New York, 1830',
    teaser: 'Une boule de laiton qui guide une famille dans le désert.',
    fiche: [
      'Le Livre de Mormon, publié en 1830, est un texte sacré pour les membres de l’Église de Jésus-Christ des Saints des Derniers Jours. Les extraits ci-dessous viennent de l’édition anglaise officielle en PDF.',
      'Dans le récit, Léhi trouve devant sa tente une boule de laiton travaillée, avec deux aiguilles qui indiquent le chemin. Plus loin, Alma la nomme Liahona, « ce qui, interprété, signifie un compas » : un don de Dieu pour guider la famille dans le désert.',
      'Jacob 7 raconte la venue de Shérem, un homme instruit qui connaissait parfaitement la langue du peuple et cherchait à rencontrer Jacob.',
    ],
    excerpts: [
      { ref: '1 Néphi 16:10', en: 'He beheld upon the ground a round ball of curious workmanship; and it was of fine brass. And within the ball were two spindles; and the one pointed the way whither we should go into the wilderness.', fr: 'Il vit sur le sol une boule ronde d’un travail curieux ; elle était de fin laiton. Et dans la boule il y avait deux aiguilles ; et l’une indiquait la direction où nous devions aller dans le désert.' },
      { ref: 'Alma 37:38', en: 'The thing which our fathers call a ball, or director, or our fathers called it Liahona, which is, being interpreted, a compass; and the Lord prepared it.', fr: 'La chose que nos pères appellent une boule, ou directeur, ou que nos pères appelaient Liahona, ce qui, interprété, signifie un compas ; et le Seigneur l’a préparée.' },
      { ref: 'Jacob 7:3', en: 'He knowing that I, Jacob, had faith in Christ who should come, he sought much opportunity that he might come unto me.', fr: 'Sachant que moi, Jacob, j’avais foi au Christ qui devait venir, il chercha souvent l’occasion de venir à moi.' },
      { ref: 'Jacob 7:4', en: 'And he was learned, that he had a perfect knowledge of the language of the people.', fr: 'Et il était instruit, de sorte qu’il avait une connaissance parfaite de la langue du peuple.' },
    ],
    verify: { level: 'ok', text: 'Versets relus dans le PDF officiel (texte extrait localement). Traductions françaises libres, non officielles.' },
    video: [
      { t: '14:51', text: 'L’auteur ouvre le Livre de Mormon et montre une illustration ; il relie la boule au globe surmonté d’une croix.' },
      { t: '15:57', text: 'Il lit 1 Néphi 16:10 (la boule de laiton à deux aiguilles).' },
      { t: '40:12', text: 'Il lit Jacob 7:3-4 (Shérem) et en tire sa propre interprétation.' },
    ],
    links: [{ url: 'https://media.ldscdn.org/pdf/lds-scriptures/book-of-mormon/book-of-mormon-34406-eng.pdf', label: 'PDF officiel (anglais)' }],
  },
  {
    id: 'video', icon: 'play', cat: 'video', type: 'Vidéo', year: '2019', yearSort: 2019,
    title: 'TARTARIA Explained! pt2: Phoenician Architects',
    sub: 'Chaîne Mind Unveiled, 58 min 15, publiée le 9 mars 2019',
    creator: 'Chaîne YouTube Mind Unveiled',
    place: 'YouTube',
    teaser: 'La vidéo qui rapproche ces sources ; à vous de juger.',
    fiche: [
      'Cette vidéo de 58 minutes relie plusieurs documents anciens à la théorie de la « Tartaria » : un recueil de gravures, une carte orientée le sud en haut, Natural Magick et le Livre de Mormon.',
      'Le cabinet présente chaque document tel qu’il est, avec sa source directe. Les idées de la vidéo restent dans les blocs « Note sur la vidéo », avec l’horodatage exact tiré de la transcription automatique (anglais).',
    ],
    excerpts: [],
    verify: { level: 'ok', text: 'Horodatages relevés dans la transcription automatique anglaise (fichier local). Les affirmations de la vidéo ne sont pas présentées comme des faits.' },
    video: [
      { t: '0:00', text: 'Recueil de gravures anciennes : alphabets, Chaldéens, Syrie et Phéniciens.' },
      { t: '6:21', text: 'L’auteur avance que « les Phéniciens sont les Irlandais ».' },
      { t: '15:57', text: 'Lecture de 1 Néphi 16:10 (Livre de Mormon).' },
      { t: '19:18', text: 'Carte ancienne « à l’envers ».' },
      { t: '30:34', text: 'Natural Magick de della Porta.' },
      { t: '40:12', text: 'Lecture de Jacob 7:3-4.' },
    ],
    links: [{ url: 'https://youtu.be/79_2SqfVH_U', label: 'Voir la vidéo sur YouTube' }],
  },
]);

export const TIMELINE = deep([
  { year: '1450', id: 'fra-mauro', text: 'Fra Mauro achève sa mappemonde à Venise.' },
  { year: '1558', id: 'della-porta', text: 'Della Porta publie Magia naturalis (4 livres) ; 20 livres en 1589.' },
  { year: '1658', id: 'della-porta', text: 'Traduction anglaise : Natural Magick, Londres.' },
  { year: '1729', id: 'galerie-t2', text: 'Van der Aa : La galerie agréable du monde, tome 2.' },
  { year: '1729', id: 'galerie-t3', text: 'Van der Aa : tome 3, Arabie, Terre Sainte, Natolie, Assyrie.' },
  { year: '1830', id: 'mormon', text: 'Publication du Livre de Mormon.' },
  { year: '1854', id: 'fra-mauro', text: 'Santarém publie la carte de Fra Mauro en 6 planches.' },
  { year: '2019', id: 'video', text: 'Mind Unveiled publie la vidéo.' },
]);

export const MARKERS = deep([
  { id: 'tartaria', label: 'Tartaria', x: 262, y: 92, text: 'Tartaria (Tartarie) : nom donné par les géographes européens aux vastes régions d’Asie centrale et du Nord, associées aux Mongols. C’est un terme géographique ancien, comme « Cathay » pour la Chine.' },
  { id: 'venise', label: 'Venise', x: 128, y: 128, text: 'Venise : ville de Fra Mauro, qui travaillait au monastère camaldule de San Michele di Murano. Sur la carte, le sud en haut place l’Europe en bas à droite.' },
  { id: 'mediterranee', label: 'Méditerranée', x: 118, y: 200, text: 'La Méditerranée : selon la notice de Stanford, elle apparaît au centre droit de la carte quand le sud est en haut.' },
  { id: 'jerusalem', label: 'Jérusalem', x: 212, y: 222, text: 'Jérusalem : centre symbolique de beaucoup de mappemondes médiévales. Chez Fra Mauro, elle est proche du centre mais pas exactement au centre.' },
  { id: 'indes', label: 'Indes', x: 304, y: 214, text: 'Les Indes : au Moyen Âge, ce nom couvre l’Inde et l’Asie du Sud. L’océan Indien est en haut à gauche de la carte originale.' },
  { id: 'ocean', label: 'Océan périphérique', x: 200, y: 352, text: 'L’océan périphérique : sur les mappemondes médiévales, un océan entoure la terre habitée. La carte de Fra Mauro garde cette forme ronde.' },
]);
export const SOUTH_UP = fix('Le sud en haut : aujourd’hui, le nord est en haut par convention. Au Moyen Âge, les mappemondes européennes mettaient souvent l’est en haut ; Fra Mauro, comme plusieurs cartes du monde islamique, met le sud en haut. Tournez la carte pour comparer.');

export const CLAIR = deep({
  'fra-mauro': 'En clair : une grande carte ronde du monde faite à Venise vers 1450, avec le sud en haut au lieu du nord.',
  'della-porta': 'En clair : un livre de « magie naturelle » (on dirait aujourd’hui sciences et recettes) où l’auteur raconte un colosse sonore et teste des tuyaux qui portent la voix.',
  'galerie-t3': 'En clair : un gros livre de gravures de 1729 sur le Proche-Orient ; la page exacte (vue 43) reste à regarder toi-même sur Gallica.',
  'galerie-t2': 'En clair : le volume d’avant, même ouvrage, même année ; la page exacte (vue 29) reste à regarder toi-même sur Gallica.',
  'mormon': 'En clair : un texte sacré de 1830 où une boule de laiton, le Liahona, guide une famille, et où un homme instruit, Shérem, vient voir Jacob.',
  'video': 'En clair : une vidéo de 2019 qui relie ces documents pour défendre une théorie ; ici, tu peux comparer ce qu’elle dit avec les sources elles-mêmes.',
});
export const GLOSS = deep([
  { id: 'gravure', label: 'gravure', text: 'Gravure : image imprimée à partir d’une plaque de cuivre ou de bois creusée à la main. Ce n’est pas une photo : le graveur dessine, simplifie et ajoute parfois des détails.' },
  { id: 'sud-en-haut', label: 'sud en haut', text: 'Cartographie sud en haut : carte dessinée avec le sud vers le haut. Le nord en haut est une convention, pas une règle de la nature.' },
  { id: 'tartre', label: 'tartre du vin', text: 'Tartre du vin : dépôt dur qui se forme dans les tonneaux de vin. En anglais ancien, « Tartar ». On s’en servait dans des recettes ; on en tire encore la crème de tartre.' },
  { id: 'airain', label: 'airain', text: 'Airain : vieux mot français pour le bronze (parfois le laiton). On le trouve souvent pour traduire « brass » dans les textes anciens.' },
  { id: 'domaine-public', label: 'domaine public', text: 'Domaine public : œuvre assez ancienne pour que chacun puisse la consulter, la copier et la partager librement.' },
  { id: 'source-primaire', label: 'source primaire', text: 'Source primaire : le document d’origine (la carte, le livre, le verset). Une source secondaire en parle après coup, comme une vidéo ou un article.' },
  { id: 'mappemonde', label: 'mappemonde', text: 'Mappemonde : carte du monde entier sur une seule image. Au Moyen Âge, elles sont souvent rondes, entourées d’un océan.' },
]);
export const SRC_GLOSS = { 'fra-mauro': ['mappemonde', 'sud-en-haut', 'source-primaire'], 'della-porta': ['airain', 'tartre', 'source-primaire'], 'galerie-t3': ['gravure', 'domaine-public'], 'galerie-t2': ['gravure', 'domaine-public'], 'mormon': ['source-primaire'], 'video': ['source-primaire'] };
export const PARCOURS = deep([
  { id: 'carte', title: 'Lire une vieille carte', src: 'fra-mauro', gloss: ['mappemonde', 'sud-en-haut'], text: 'Repère d’abord où est le haut. Chez Fra Mauro (1450), c’est le sud. Cherche ensuite la mer que tu connais : la Méditerranée. Le reste se place autour.', tip: 'Essaie : tourne la carte de 180° dans l’onglet Carte 1450.' },
  { id: 'gravure', title: 'Lire une gravure de 1729', src: 'galerie-t3', gloss: ['gravure', 'domaine-public'], text: 'Une gravure n’est pas une photo. L’artiste dessine sur une plaque, souvent d’après des récits ou d’autres images. Elle montre comment on imaginait un lieu, pas forcément comment il était.', tip: 'Les pages exactes f43 et f29 n’ont pas été vérifiées ici : ouvre-les toi-même sur Gallica.' },
  { id: 'livre', title: 'Lire un livre de science ancien', src: 'della-porta', gloss: ['airain', 'tartre'], text: 'Les mots changent de sens. « Magick » veut dire ici sciences et recettes de la nature. « Tartar » veut dire tartre du vin. Note aussi quand l’auteur dit « j’ai lu » (il rapporte) ou « j’ai essayé » (il teste).', tip: 'Dans le livre 19, chapitre 1, trouve les deux.' },
  { id: 'religieux', title: 'Lire un texte religieux', src: 'mormon', gloss: ['source-primaire'], text: 'Un texte sacré compte beaucoup pour des croyants. On le lit avec respect, en citant le livre, le chapitre et le verset exacts, sans lui faire dire autre chose.', tip: 'Compare 1 Néphi 16:10 et Alma 37:38 : que dit chaque verset du Liahona ?' },
  { id: 'video', title: 'Comparer une vidéo à ses sources', src: 'video', gloss: ['source-primaire'], text: 'Une vidéo est une source secondaire : elle interprète. Pour juger, va voir chaque document cité, avec l’horodatage, et regarde si la source dit vraiment la même chose.', tip: 'Ouvre une « Note sur la vidéo » et suis un horodatage.' },
]);
export const QUIZ = deep([
  { q: 'Une gravure de 1729, c’est…', a: ['Une photo ancienne', 'Une image dessinée et imprimée à la main', 'Une carte satellite'], ok: 1, why: 'La photographie n’existe qu’à partir du XIXe siècle. Une gravure est dessinée par un artiste.' },
  { q: 'Dans Natural Magick, « Tartar » veut dire…', a: ['La Tartarie, en Asie', 'Le tartre du vin, un ingrédient', 'Un peuple de géants'], ok: 1, why: 'Le livre le dit : « the lees of old wine… commonly called Tartar », la lie de vieux vin.' },
  { q: 'Dans le Livre de Mormon, le Liahona est…', a: ['Une boule de laiton qui indique le chemin', 'Une ville d’Amérique', 'Un navire'], ok: 0, why: '1 Néphi 16:10 et Alma 37:38 le décrivent comme une boule de laiton, un compas préparé par le Seigneur.' },
  { q: 'Selon Jacob 7:4, Shérem…', a: ['Était un roi', 'Était instruit et connaissait parfaitement la langue du peuple', 'Venait de Venise'], ok: 1, why: 'Le verset dit : « he was learned, that he had a perfect knowledge of the language of the people ».' },
  { q: 'Une vidéo YouTube qui commente une vieille carte est…', a: ['Une source primaire', 'Une source secondaire'], ok: 1, why: 'La carte est la source primaire ; la vidéo en parle après coup.' },
]);
export const DEFI = ['tartaria', 'venise', 'jerusalem'];

// v1.0.2 : planches des tomes 2 et 3, titres recopiés des légendes du catalogue Gallica
// (/workspace/recherche-nouvelle-app-sources/gallica-btv1b105097570.html et g43.html). Images non regardées.
export const PLANCHES = {
  'galerie-t2': { ark: 'https://gallica.bnf.fr/ark:/12148/btv1b105097570/', items: [
    [23, 'Pl. 12qq', 'Vision d’Ezéchiel'], [30, 'Pl. 12xxa', 'Table d’or des pains de proposition'], [32, 'Pl. 12zz', 'Chandelier d’or d’Ezéchiel'],
    [33, 'Pl. 12zza', 'Chandelier d’or'], [34, 'Pl. 12aaa', 'Chandelier d’or amené à Rome'], [35, 'Pl. 12bbba', 'Tous les Livres saints divisés en 22 roles ou volumes'],
    [48, 'Pl. 13a', 'Jérusalem, Temple de Salomon, plan'],
  ] },
  'galerie-t3': { ark: 'https://gallica.bnf.fr/ark:/12148/btv1b10509743s/', items: [
    [14, 'Pl. 13e', 'Temple de Salomon, face au bâtiment d’Israël (vues 14 à 16)'], [41, 'Pl. 15q', 'Sigles des Hébreux'],
    [46, 'Pl. 15x', 'Six anciens Alphabets'], [47, 'Pl. 15y', 'Six anciens Alphabets'], [48, 'Pl. 15z', 'Six anciens Alphabets'], [49, 'Pl. 15aa', 'Six anciens Alphabets'],
    [50, 'Pl. 15bb', 'Six anciens Alphabets'], [51, 'Pl. 15cc', 'Six anciens Alphabets'], [52, 'Pl. 15dd', 'Six anciens Alphabets'],
  ] },
};
