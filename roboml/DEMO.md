# Démo de la partie 2

## Préparation (depuis le dossier `roboml/`)

```bash
npm run langium:generate
```

```bash
npm run build
```

```bash
npm test
```

```bash
code --extensionDevelopmentPath=$PWD
```

## Déroulé

1. Dans la nouvelle fenêtre, ouvrir `examples/exemple1.rob` puis `exemple2.rob` : coloration et aucune erreur.
2. Ouvrir `examples/complet.rob` : tous les concepts du métamodèle.
3. Ctrl/Cmd + clic sur un appel ou une variable : on arrive à sa déclaration.
4. Ouvrir `examples/erreurs.rob` : trois erreurs et un avertissement.
5. Dans `src/language/robo-ml.langium`, lancer « Langium: Show Railroad Syntax Diagram » (extension Langium requise).
6. Montrer la priorité sur le [Playground Langium](https://langium.org/playground/) avec `1 + 2 * 3`.

## Questions probables

| Question | Réponse |
|---|---|
| Pourquoi une règle par niveau d'expression ? | Langium refuse la récursion à gauche ; la chaîne de règles fixe la priorité. |
| Pourquoi `FunctionDecl` et pas `Function` ? | `Function` est un nom réservé en JavaScript. |
| Pourquoi un `ScopeProvider` ? | La portée par défaut accepte une variable utilisée avant sa déclaration. |
| Grammaire ou validateur ? | La grammaire fixe la forme ; le validateur vérifie `entry`, le nombre d'arguments et le camelCase. |

## Limites connues

- Pas de vérification des types : `true + 3` est accepté, comme `var void x = 0`.
- Deux déclarations du même nom ne sont pas signalées.
- Une instruction juste après un `return` sans valeur provoque une erreur.
