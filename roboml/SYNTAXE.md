# Syntaxe de RoboML (étape 0)

Exemples : [exemple1](examples/exemple1.rob), [exemple2](examples/exemple2.rob), [complet](examples/complet.rob).

| Concept | Écriture |
|---|---|
| Fonction | `let number double (number value) { ... }` |
| Variable | `var number x = 0` |
| Affectation | `x = x + 1` |
| Boucle | `loop condition { ... }` |
| Condition | `if condition { ... } else { ... }` |
| Retour | `return` ou `return x` |
| Déplacement | `Forward`, `Backward`, `Left`, `Right` + distance |
| Rotation | `Clock`, `CounterClock` + angle en degrés |
| Vitesse | `setSpeed(150 in mm)`, par seconde |
| Capteurs | `getDistance()`, `getTimestamp()` |
| Unités | `30 in cm` ou `30 cm` |

## Priorité, de la plus faible à la plus forte

`or`, `and`, comparaisons, `+ -`, `* /`, `not` et `-` unaires, unités.

## Unités

- La valeur interne d'une distance est en mm. Un nombre sans unité est déjà en mm.
- `in` convertit un nombre écrit en dur : `30 in cm` vaut 300.
- Sur un capteur, `in` ne change rien : `getDistance() in cm` reste la distance en mm.
- `in` est prioritaire : `dist - 25 in cm` vaut `dist - 250`.
- Le temps est en ms, les angles en degrés.

`mm`, `cm` et `m` sont des mots réservés : aucune variable ne peut porter ces noms.
