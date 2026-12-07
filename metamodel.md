# Métamodèle de RoboML

Syntaxe abstraite du langage RoboML : un langage impératif pour piloter un petit robot à quatre roues muni d'un capteur de distance à ultrasons.

> Pour afficher les diagrammes dans VSCode : extension **Markdown Preview Mermaid Support**, puis `Ctrl+Shift+V`.

## 1. Concepts du domaine

| Famille | Concepts |
|---|---|
| Structure | `Model`, `Function`, `Param`, `Block` |
| Instructions | `VariableDeclaration`, `Assignment`, `Loop`, `Condition`, `Movement`, `Rotation`, `SetSpeed`, `Return`, `FunctionCall` |
| Expressions | `NumberLiteral`, `BooleanLiteral`, `VariableRef`, `BinaryExpression`, `UnitCast`, `SensorCall`, `FunctionCall` |
| Énumérations | `Type`, `Direction`, `RotationDirection`, `Unit`, `Sensor`, `Operator` |

Correspondance avec les concepts obligatoires du sujet :

- **Mouvement** (avant, arrière, côtés) : `Movement` + `Direction`
- **Rotation** : `Rotation` + `RotationDirection`
- **Vitesse** : `SetSpeed`
- **Capteurs** (temps, distance) : `SensorCall` + `Sensor`
- **Unités** : `UnitCast` + `Unit`
- **Arithmétique et booléens** : `BinaryExpression` + `Operator`, `NumberLiteral`, `BooleanLiteral`
- **Structures de contrôle** : `Loop`, `Condition`
- **Fonctions et variables** : `Function`, `Param`, `FunctionCall`, `VariableDeclaration`, `VariableRef`, `Assignment`

## 2. Choix de conception

- **Unités sous forme de cast** : `150 in mm` est modélisé par `UnitCast` (une expression + une unité). Un seul concept, et ça s'applique à n'importe quelle expression (`dist - 25 in cm`).
- **`Statement` et `Expression` sont abstraits**, avec des sous-classes concrètes.
- **Composition** (losange plein) : le parent contient l'enfant. **Référence** (flèche simple) : on pointe vers une déclaration existante (`VariableRef`, `Assignment`, `FunctionCall`).
- **`Variable` abstrait** regroupe `VariableDeclaration` et `Param` : une variable peut être référencée qu'elle soit locale ou paramètre.
- **`FunctionCall` est à la fois instruction et expression** : `square()` seul est une instruction, `f(3) + 1` est une expression.

## 3. Diagramme de classes

### 3.1 Structure et instructions

```mermaid
classDiagram
    class Model
    class Function {
        +String name
        +Type returnType
    }
    class Variable {
        <<abstract>>
        +String name
        +Type type
    }
    class Param
    class Block
    class Statement {
        <<abstract>>
    }
    class Expression {
        <<abstract>>
    }

    Model "1" *-- "0..*" Function : functions
    Function "1" *-- "0..*" Param : params
    Function "1" *-- "1" Block : body
    Block "1" *-- "0..*" Statement : statements

    Variable <|-- Param
    Variable <|-- VariableDeclaration

    Statement <|-- VariableDeclaration
    Statement <|-- Assignment
    Statement <|-- Loop
    Statement <|-- Condition
    Statement <|-- Movement
    Statement <|-- Rotation
    Statement <|-- SetSpeed
    Statement <|-- Return
    Statement <|-- FunctionCall

    class VariableDeclaration
    class Assignment
    class Loop
    class Condition
    class Movement {
        +Direction direction
    }
    class Rotation {
        +RotationDirection direction
    }
    class SetSpeed
    class Return

    VariableDeclaration "1" *-- "1" Expression : value
    Assignment "1" --> "1" Variable : variable
    Assignment "1" *-- "1" Expression : value
    Loop "1" *-- "1" Expression : condition
    Loop "1" *-- "1" Block : body
    Condition "1" *-- "1" Expression : condition
    Condition "1" *-- "1" Block : then
    Condition "1" *-- "0..1" Block : else
    Movement "1" *-- "1" Expression : distance
    Rotation "1" *-- "1" Expression : angle
    SetSpeed "1" *-- "1" Expression : speed
    Return "1" *-- "0..1" Expression : value
```

### 3.2 Expressions

```mermaid
classDiagram
    class Expression {
        <<abstract>>
    }
    class Variable {
        <<abstract>>
    }
    class Function

    Expression <|-- NumberLiteral
    Expression <|-- BooleanLiteral
    Expression <|-- VariableRef
    Expression <|-- BinaryExpression
    Expression <|-- UnitCast
    Expression <|-- SensorCall
    Expression <|-- FunctionCall

    class NumberLiteral {
        +Double value
    }
    class BooleanLiteral {
        +Boolean value
    }
    class BinaryExpression {
        +Operator operator
    }
    class UnitCast {
        +Unit unit
    }
    class SensorCall {
        +Sensor sensor
    }

    BinaryExpression "1" *-- "1" Expression : left
    BinaryExpression "1" *-- "1" Expression : right
    UnitCast "1" *-- "1" Expression : value
    VariableRef "1" --> "1" Variable : variable
    FunctionCall "1" --> "1" Function : function
    FunctionCall "1" *-- "0..*" Expression : args
```

### 3.3 Énumérations

```mermaid
classDiagram
    class Type {
        <<enumeration>>
        VOID
        NUMBER
        BOOLEAN
    }
    class Direction {
        <<enumeration>>
        FORWARD
        BACKWARD
        LEFT
        RIGHT
    }
    class RotationDirection {
        <<enumeration>>
        CLOCK
        COUNTER_CLOCK
    }
    class Unit {
        <<enumeration>>
        MM
        CM
        M
    }
    class Sensor {
        <<enumeration>>
        DISTANCE
        TIMESTAMP
    }
    class Operator {
        <<enumeration>>
        PLUS
        MINUS
        TIMES
        DIVIDE
        LT
        GT
        LE
        GE
        EQ
        NEQ
        AND
        OR
    }
```

## 4. Validation avec les exemples du sujet

On vérifie que le métamodèle permet de représenter les programmes exemples.

### Exemple 1

```
let void entry () {
    setSpeed(150 in mm)
    var number count = 0
    loop count < 5 { count = count + 1  square() }
}
let void square() { Forward 30 in cm   Clock 90   ... }
```

```
Model
├── Function (name=entry, returnType=VOID)
│   └── Block
│       ├── SetSpeed
│       │   └── speed: UnitCast (unit=MM)
│       │       └── value: NumberLiteral (150)
│       ├── VariableDeclaration (name=count, type=NUMBER)
│       │   └── value: NumberLiteral (0)
│       └── Loop
│           ├── condition: BinaryExpression (operator=LT)
│           │   ├── left: VariableRef ──> count
│           │   └── right: NumberLiteral (5)
│           └── body: Block
│               ├── Assignment (variable ──> count)
│               │   └── value: BinaryExpression (operator=PLUS)
│               │       ├── left: VariableRef ──> count
│               │       └── right: NumberLiteral (1)
│               └── FunctionCall (function ──> square)
└── Function (name=square, returnType=VOID)
    └── Block
        ├── Movement (direction=FORWARD)
        │   └── distance: UnitCast (unit=CM)
        │       └── value: NumberLiteral (30)
        ├── Rotation (direction=CLOCK)
        │   └── angle: NumberLiteral (90)
        └── ... (même motif répété)
```

### Exemple 2

```
let void entry () {
    setSpeed(200 mm)
    var number time = getTimestamp()
    loop time < 60000 {
        var number dist = getDistance() in cm
        Forward dist - 25 in cm
        Clock 90
        time = getTimestamp()
    }
}
```

```
Model
└── Function (name=entry, returnType=VOID)
    └── Block
        ├── SetSpeed
        │   └── speed: NumberLiteral (200)      (variante sans « in »)
        ├── VariableDeclaration (name=time, type=NUMBER)
        │   └── value: SensorCall (sensor=TIMESTAMP)
        └── Loop
            ├── condition: BinaryExpression (operator=LT)
            │   ├── left: VariableRef ──> time
            │   └── right: NumberLiteral (60000)
            └── body: Block
                ├── VariableDeclaration (name=dist, type=NUMBER)
                │   └── value: UnitCast (unit=CM)
                │       └── value: SensorCall (sensor=DISTANCE)
                ├── Movement (direction=FORWARD)
                │   └── distance: UnitCast (unit=CM)
                │       └── value: BinaryExpression (operator=MINUS)
                │           ├── left: VariableRef ──> dist
                │           └── right: NumberLiteral (25)
                ├── Rotation (direction=CLOCK)
                │   └── angle: NumberLiteral (90)
                └── Assignment (variable ──> time)
                    └── value: SensorCall (sensor=TIMESTAMP)
```

Tous les éléments des deux programmes trouvent leur place dans le métamodèle.

## 5. Passage à Langium (Partie 2)

| Métamodèle | Grammaire Langium |
|---|---|
| Classe concrète | Règle de parser (`Loop: 'loop' ...`) |
| Classe abstraite | Règle d'union (`Statement: Loop \| Condition \| ...`) |
| Composition `x: Expression` | `x=Expression` (ou `x+=Expression` pour `0..*`) |
| Référence | `x=[Variable:ID]` |
| Énumération | Règle `returns string` ou alternative de mots-clés |
| Attribut `name`, `value` | `name=ID`, `value=NUMBER` |
