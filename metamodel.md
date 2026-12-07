
## Diagramme de classes

### Structure et instructions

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

### Expressions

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
    Expression <|-- UnaryExpression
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
    class UnaryExpression {
        +UnaryOperator operator
    }
    class UnitCast {
        +Unit unit
    }
    class SensorCall {
        +Sensor sensor
    }

    BinaryExpression "1" *-- "1" Expression : left
    BinaryExpression "1" *-- "1" Expression : right
    UnaryExpression "1" *-- "1" Expression : operand
    UnitCast "1" *-- "1" Expression : value
    VariableRef "1" --> "1" Variable : variable
    FunctionCall "1" --> "1" Function : function
    FunctionCall "1" *-- "0..*" Expression : args
```

### Énumérations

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
    class UnaryOperator {
        <<enumeration>>
        NOT
        NEG
    }
```
