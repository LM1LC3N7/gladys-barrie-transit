# Barrie Bus Departures

Les **prochains passages des bus** de Barrie (Ontario) en temps réel et
l’**état des lignes principales** (100 Rouge, 101 Bleue, 400 Express) près de
chez vous, dans Gladys.

Intégration non officielle : elle n’est ni affiliée à la Ville de Barrie, ni
approuvée par elle. Barrie Transit et son logo sont des marques de la Ville de
Barrie ; l’intégration n’utilise ni l’une ni l’autre (la licence des données
les exclut) et ne nomme la ville que pour dire d’où viennent les données.

Elle a été essayée sur les vrais flux de la Ville, jamais testée dans une
vraie maison : dites-nous sur le forum Gladys comment elle se comporte chez
vous.

**Données révocables** : la Ville publie ses flux sous une licence qu’elle peut
retirer, et peut les modifier ou les arrêter à tout moment sans préavis. Dans ce
cas, après environ 3 minutes de lectures ratées, les appareils affichent «
inconnu » au lieu des derniers passages, et la ligne d’état dit que le flux a
disparu.

## Démarrer en 3 étapes

Aucune connaissance technique ni aucun compte : il n’y a **rien à créer,
aucune clé**.

1. **Vérifiez l’adresse de votre maison dans Gladys** : _Paramètres →
   Maisons_. La maison doit avoir une position sur la carte. L’intégration
   s’en sert pour trouver les arrêts proches. La position reste dans votre
   Gladys.
2. **Installez l’intégration** depuis le catalogue, et acceptez l’accès à la
   position de la maison. Ouvrez sa page de configuration et cliquez sur
   **Enregistrer**, sans rien remplir.
3. Ouvrez l’onglet **Découverte** de l’intégration. Les 3 arrêts les plus
   proches de chez vous y sont proposés, avec leur nom et la direction de
   leurs lignes, ex. « Barrie – Downtown Hub (11 → Downtown Barrie
   Terminal) », ainsi que l’appareil **Barrie – Lignes principales**. Cliquez
   sur **Ajouter** sur ceux que vous voulez.

C’est tout. Vous avez maintenant les **prochains passages** à chaque arrêt et
l’état des lignes principales.

Le message en haut de la page de configuration vous dit quoi faire ensuite.
Par exemple : « Prêt : 3 arrêts et les lignes à ajouter. Ouvrez l’onglet
Découverte… ».

Les noms des appareils commencent par **Barrie –** : faciles à retrouver dans
la liste des appareils de Gladys. Vous pouvez les renommer librement dans
Gladys.

### Afficher les passages sur le tableau de bord

1. Ouvrez le tableau de bord, puis cliquez sur **Modifier**.
2. Ajoutez un widget et choisissez **Passages à Barrie**.
3. Choisissez l’arrêt, puis enregistrez.

Le widget **État des lignes principales** s’ajoute de la même façon.

Les passages suivis en temps réel sont en vert. Les horaires théoriques
portent un **~** et sont en gris : « ~12 min » veut dire « prévu dans 12
minutes ». Quand il manque quelque chose à la liste, la carte le dit sous les
passages.

## D’où viennent les passages

- **Bus** : les prévisions temps réel de la Ville de Barrie (GTFS-Realtime,
  ouvertes, sans clé), lues toutes les 30 secondes par défaut pour tous vos
  arrêts à la fois. La Ville les reconstruit toutes les 30 secondes ;
  l’intégration ne les relit jamais avant 27 secondes. Des prévisions de plus de
  10 minutes, ou sans date, ne sont pas affichées : après environ 3 minutes de
  telles lectures, l’arrêt affiche la panne.
- **Bus pas encore annoncés** : la Ville annonce la plupart des bus des heures à
  l’avance, mais pas tous. Les autres viennent des **horaires** de l’arrêt (en gris,
  avec un **~**). Un bus n’apparaît qu’une fois : dès qu’il est suivi, sa
  prévision remplace l’heure prévue. Un bus en retard à son premier arrêt quitte
  la liste 30 secondes après son heure prévue, et revient quand la Ville le suit. À un arrêt qu’un bus suivi ne
  dessert pas ce jour-là (un détour), il n’est pas affiché. Une course annulée, un bus déjà
  passé en avance et un bus qui finit sa course à
  votre arrêt ne sont pas affichés.
- **Les horaires, les directions et les descriptions des arrêts** viennent de
  Transitous, un service communautaire gratuit. Chacun de vos arrêts l’interroge
  une fois par demi-heure (48 requêtes par jour) ; un arrêt filtré sur une ligne
  dans un grand terminus, jusqu’à trois fois de plus, pour trouver une ligne rare.
  Les arrêts suggérés et ceux que vous cherchez le sont environ une fois par jour.
  Un redémarrage de l’intégration le réinterroge.
- **Si les horaires ne répondent pas**, ou ne couvrent pas ce jour, les bus suivis
  restent affichés, avec « (liste incomplète) » dans le résumé. Si aucun bus suivi
  n’arrive non plus, l’arrêt dit que les passages sont inconnus, jamais « aucun
  passage » à tort. Les jours sans aucun bus (25 décembre, 1er janvier, Vendredi saint,
  dimanche de Pâques), il dit bien « aucun passage ». Les horaires sont redemandés quelques minutes plus tard, puis de
  moins en moins souvent tant que la panne dure (toutes les 6 heures au plus long). Un arrêt
  refusé alors que les autres ont leur réponse est redemandé après 5 minutes, puis 10,
  20 et 30.
- **État des lignes principales** : les alertes de service de la Ville, lues
  toutes les 2 minutes.

Quand un serveur de la Ville répond par une erreur, est surchargé (HTTP 429, 5xx)
ou ne répond pas, l’intégration le laisse tranquille une minute, puis 2, 4… jusqu’à
6 heures, ou plus longtemps s’il le demande (`Retry-After`, plafonné à 6 heures).
Cette pause survit à un redémarrage de l’intégration. Une lecture ratée ne change
rien aux appareils ; après environ 3 minutes (3 lectures ratées de suite au moins),
ils affichent 999 et une ligne vide (arrêts), `Inconnu` (lignes principales) et «
Pas de données pour l’instant » dans le résumé, et la ligne d’état de l’intégration
dit ce qui se passe, jusqu’à la prochaine bonne lecture. Une ligne perturbée ou
rétablie entre-temps lance ses scènes à cette lecture. Au-delà de 5 minutes, le
déclencheur de passage n’annonce pas en retard les seuils franchis entre-temps. Les
widgets et les actions de scène le disent aussi. Un flux que la Ville ne sert plus
(HTTP 404 ou 410) ou refuse (401, 403) est signalé comme tel, et relu après 5
minutes, 10, 30, puis une fois par heure, jusqu’à son retour.

## Surveiller d’autres arrêts (travail, école…)

Pour un arrêt loin de chez vous :

1. En bas de la page de configuration, cliquez sur **Chercher un arrêt**.
   Tapez une rue, un lieu ou le numéro de l’arrêt, ex. « Downtown Hub » ou
   « Georgian College ».
2. La réponse liste les arrêts avec leur numéro et la direction de leurs
   lignes, ex. `1 — Downtown Hub (11 → …)`.
3. Copiez le numéro (`1`) dans **Arrêts**, enregistrez, puis ajoutez l’arrêt
   dans l’onglet **Découverte**.

Le numéro est celui écrit sur le panneau de l’arrêt (de 1 à 9999). Chaque
côté de la rue a son numéro (Downtown Hub : `1` et `2`), comme chaque quai du
terminus Allandale (quai 3 : `9003`).

### Pour aller plus loin

Le champ **Arrêts** accepte plusieurs numéros séparés par des virgules, un
filtre de lignes après `@` et un nom après `:`.

| Saisie                | Signification                             |
| --------------------- | ----------------------------------------- |
| `1`                   | toutes les lignes qui passent à l’arrêt 1 |
| `1@11`                | la ligne 11 seulement                     |
| `1@11\|2A`            | les lignes 11 et 2A                       |
| `1@11:Bus du travail` | la ligne 11, affichée « Bus du travail »  |
| `777@400`             | la 400 Express à Park Place               |
| `9003`                | terminus Allandale, quai 3                |

Les lignes s’écrivent comme sur les panneaux : `8A`, `12B`, `100`, `400`.

## Ce que contient chaque appareil

**Arrêt :**

- **Prochain passage**, **Passage 2**… : les minutes d’attente, pour un bus suivi
  ou, à défaut, prévu. 999 veut dire aucun passage dans les 16 prochaines heures,
  ni en direct ni à l’horaire, ou pas de données pour l’instant (le résumé dit
  lequel des deux).
- **Ligne du prochain passage**… : la ligne (« 11 », « 2A »).
- **Prochains passages** : un résumé, ex. `11 3 min · 2A ~25 min` (« ~ » : prévu,
  non suivi).

**Lignes principales :** pour la 100 Rouge, la 101 Bleue et la 400 Express,
un **état** (`Normal`, `Perturbé`, `Avis` ou `Inconnu`) et le **message** de
l’alerte de la Ville. Pas de service, service réduit ou gros retards sont une
perturbation ; un détour ou toute autre annonce est un avis. Les alertes qui
ne visent qu’un arrêt (arrêt déplacé, fermé pour travaux) ne changent pas
l’état d’une ligne. `Inconnu` : le flux d’alertes a plus de 10 minutes, ou n’a
pas été lu depuis un moment.

## Scènes

**Déclencheurs :**

- **Passage imminent** : un bus **suivi en direct** descend sous 1, 2, 3, 5, 10 ou
  15 minutes. Exemple : « quand le 8A est à 5 minutes, allumer l’entrée ». Vos
  scènes existantes continuent de fonctionner, sans rien changer.
- **Passage imminent (au choix)** : le même, avec un choix de plus, **Passages
  pris en compte**. « Suivis en direct seulement », le réglage de départ, est le
  déclencheur ci-dessus. « Aussi les passages prévus, non suivis » compte aussi les
  heures marquées **~** : la scène peut alors partir pour un bus qui passera bien
  plus tard, ou déjà passé en avance.
- Pour les deux :
  - À chaque passage, un bus ne lance qu’une fois la scène pour un même nombre de
    minutes, même si son heure oscille, ou s’il est d’abord prévu puis suivi (redémarrer
    l’intégration l’oublie). Si Gladys refuse l’événement, il est renvoyé une seule
    fois, à la lecture suivante, s’il est encore vrai.
  - Un bus déjà sous ce nombre de minutes quand il arrive dans la liste ne lance
    pas la scène, ni un bus déjà parti.
  - Quand la Ville cesse de suivre un bus en approche, son heure prévue compte de
    nouveau pour « Aussi les passages prévus, non suivis », si le bus en était à
    2 minutes au plus.
  - **Ligne** : écrivez-la exactement comme sur le tableau, majuscules comprises
    (`11`, `8A`). « 8a » ne lance jamais la scène.
  - La scène reçoit l’arrêt, la ligne, les minutes, **Suivi en direct** (oui/non) et
    **Suivi ou prévu** (en toutes lettres).
- **État d’une ligne modifié** : une ligne principale est perturbée, revient à
  la normale ou reçoit un avis. Exemple : « si la 400 est perturbée,
  m’envoyer un message ».

**Actions :**

- **Lire les prochains passages** : ex. un message chaque matin « Votre 8A
  passe dans {{minutes}} minutes ({{timing}}) ». Elle donne le premier passage même
  quand il est seulement prévu : **Suivi en direct** et **Suivi ou prévu** le disent,
  **Suivant suivi en direct** le dit pour le suivant. L’action échoue, plutôt que de
  répondre « 0 passage », quand la ligne demandée peut manquer à la liste.
- **Lire l’état d’une ligne** : renvoie l’état, le message de la Ville et
  `normal` (vrai ou faux).

## Dépannage

| Message ou symptôme                                                          | Que faire                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| « indiquez l’adresse de votre maison »                                       | _Paramètres → Maisons_ : placez la maison sur la carte, puis réenregistrez la configuration de l’intégration.                                                                                                        |
| « Gladys n’a pas partagé la position de votre maison »                       | Réinstallez l’intégration et acceptez l’accès à la position, ou tapez des numéros d’arrêt.                                                                                                                           |
| Rien dans l’onglet Découverte                                                | Lisez le message de la page de configuration : il dit ce qui manque.                                                                                                                                                 |
| « L’arrêt … n’est pas dans la liste des arrêts Barrie »                      | Vérifiez le numéro sur le panneau. Un tout nouvel arrêt arrive avec la version suivante de l’intégration.                                                                                                            |
| « Barrie a mal répondu ces derniers temps : prochain essai dans … »          | Rien à faire : l’intégration réessaie seule à ce moment ; les appareils affichent 999 / `Inconnu`.                                                                                                                   |
| « (liste incomplète) », « Le service d’horaires (Transitous) ne répond pas » | Rien à faire : les bus suivis restent affichés. Les horaires sont redemandés, de moins en moins souvent tant que la panne dure (toutes les 6 heures au plus long).                                                   |
| « … n’est plus mis à jour depuis … min »                                     | Le flux de Barrie s’est arrêté : rien à faire, les appareils reviennent avec lui.                                                                                                                                    |
| « Le flux de données ouvertes de Barrie a disparu », « … refuse le flux »    | La Ville a déplacé, retiré ou restreint son flux : suivez les mises à jour de cette intégration.                                                                                                                     |
| « Aucun passage » (999) à tous les arrêts, toute la journée                  | Aucun bus ne roule à Barrie les 25 décembre, 1er janvier, Vendredi saint et dimanche de Pâques. Rien à faire.                                                                                                        |
| Un arrêt reste à 999                                                         | Aucun passage dans les 16 prochaines heures, ou un filtre de lignes qui ne correspond à aucune ligne de l’arrêt.                                                                                                     |
| La scène « Passage imminent » ne part pas                                    | Le bus n’était pas suivi en direct (**~**) : prenez « Passage imminent (au choix) » et choisissez « Aussi les passages prévus, non suivis ». Ou la **Ligne** n’est pas écrite comme sur le tableau (`8A`, pas `8a`). |

## Confidentialité, données et licences

- La position de la maison sert seulement à chercher les arrêts proches, dans
  la liste livrée avec l’intégration : elle n’est envoyée nulle part.
- Données : le GTFS statique de la Ville de Barrie (la liste des arrêts, mise
  à jour à chaque version), son temps réel et ses alertes, sous la
  [licence Barrie GTFS](https://www.barrie.ca/services-payments/transportation-parking/barrie-transit/barrie-gtfs)
  : droit non exclusif, limité et révocable d’utiliser, reproduire et
  redistribuer ; fournies « telles quelles » et « selon disponibilité », sans
  garantie de la Ville, qui peut les modifier ou les arrêter à tout moment sans
  préavis. Utiliser les données, par cette intégration aussi, vaut acceptation
  de cette licence.
- Barrie Transit et son logo sont des marques de la Ville de Barrie ; cette
  intégration est non officielle, ni affiliée à la Ville ni approuvée par
  elle.
- Horaires, directions et descriptions des arrêts : [Transitous](https://transitous.org/sources/),
  un service communautaire gratuit, d’après les horaires publiés.
- Code de l’intégration : licence Apache 2.0.
