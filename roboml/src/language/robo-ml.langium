grammar RoboMl

// ---------- Types : traduction de metamodel.md ----------
// 'Function' du métamodèle s'appelle FunctionDecl : le nom est réservé en JavaScript.

type Type = 'void' | 'number' | 'boolean';
type Direction = 'Forward' | 'Backward' | 'Left' | 'Right';
type RotationDirection = 'Clock' | 'CounterClock';
type Unit = 'mm' | 'cm' | 'm';
type Sensor = 'getDistance' | 'getTimestamp';
type Operator = '+' | '-' | '*' | '/' | '<' | '>' | '<=' | '>=' | '==' | '!=' | 'and' | 'or';
type UnaryOperator = 'not' | '-';

interface Model {
    functions: FunctionDecl[]
}
interface FunctionDecl {
    name: string
    returnType: Type
    params: Param[]
    body: Block
}
interface Block {
    statements: Statement[]
}

interface Statement {}
interface Expression {}

// Variable regroupe les paramètres et les variables locales
interface Variable {
    name: string
    type: Type
}
interface Param extends Variable {}
interface VariableDeclaration extends Variable, Statement {
    value: Expression
}

interface Assignment extends Statement {
    variable: @Variable
    value: Expression
}
interface Loop extends Statement {
    condition: Expression
    body: Block
}
interface Condition extends Statement {
    condition: Expression
    thenBlock: Block
    elseBlock?: Block
}
interface Movement extends Statement {
    direction: Direction
    distance: Expression
}
interface Rotation extends Statement {
    direction: RotationDirection
    angle: Expression
}
interface SetSpeed extends Statement {
    speed: Expression
}
interface Return extends Statement {
    value?: Expression
}

interface NumberLiteral extends Expression {
    value: number
}
interface BooleanLiteral extends Expression {
    value: boolean
}
interface VariableRef extends Expression {
    variable: @Variable
}
interface BinaryExpression extends Expression {
    operator: Operator
    left: Expression
    right: Expression
}
interface UnaryExpression extends Expression {
    operator: UnaryOperator
    operand: Expression
}
interface UnitCast extends Expression {
    unit: Unit
    value: Expression
}
interface SensorCall extends Expression {
    sensor: Sensor
}
interface FunctionCall extends Statement, Expression {
    function: @FunctionDecl
    args: Expression[]
}

// ---------- Structure ----------

entry Model returns Model:
    {Model} functions+=FunctionDecl*;

FunctionDecl returns FunctionDecl:
    'let' returnType=('void' | 'number' | 'boolean') name=ID
    '(' (params+=Param (',' params+=Param)*)? ')'
    body=Block;

Param returns Param:
    type=('void' | 'number' | 'boolean') name=ID;

Block returns Block:
    {Block} '{' statements+=Statement* '}';

// ---------- Instructions ----------

Statement returns Statement:
    VariableDeclaration | Assignment | Loop | Condition | Movement
    | Rotation | SetSpeed | Return | FunctionCall;

VariableDeclaration returns VariableDeclaration:
    'var' type=('void' | 'number' | 'boolean') name=ID '=' value=Expression;

Assignment returns Assignment:
    variable=[Variable:ID] '=' value=Expression;

Loop returns Loop:
    'loop' condition=Expression body=Block;

Condition returns Condition:
    'if' condition=Expression thenBlock=Block ('else' elseBlock=Block)?;

Movement returns Movement:
    direction=('Forward' | 'Backward' | 'Left' | 'Right') distance=Expression;

Rotation returns Rotation:
    direction=('Clock' | 'CounterClock') angle=Expression;

SetSpeed returns SetSpeed:
    'setSpeed' '(' speed=Expression ')';

Return returns Return:
    {Return} 'return' (value=Expression)?;

FunctionCall returns FunctionCall:
    function=[FunctionDecl:ID] '(' (args+=Expression (',' args+=Expression)*)? ')';

// ---------- Expressions : une règle par niveau, du moins au plus prioritaire ----------

Expression returns Expression:
    Or;

Or returns Expression:
    And ({BinaryExpression.left=current} operator='or' right=And)*;

And returns Expression:
    Comparison ({BinaryExpression.left=current} operator='and' right=Comparison)*;

// '?' et non '*' : a < b < c est refusé
Comparison returns Expression:
    Addition ({BinaryExpression.left=current}
        operator=('<' | '>' | '<=' | '>=' | '==' | '!=') right=Addition)?;

Addition returns Expression:
    Multiplication ({BinaryExpression.left=current} operator=('+' | '-') right=Multiplication)*;

Multiplication returns Expression:
    Unary ({BinaryExpression.left=current} operator=('*' | '/') right=Unary)*;

Unary returns Expression:
    {UnaryExpression} operator=('not' | '-') operand=Unary
    | Cast;

Cast returns Expression:
    Primary ({UnitCast.value=current} 'in'? unit=('mm' | 'cm' | 'm'))?;

Primary returns Expression:
    '(' Expression ')'
    | NumberLiteral | BooleanLiteral | SensorCall | FunctionCall | VariableRef;

NumberLiteral returns NumberLiteral:
    value=NUMBER;

BooleanLiteral returns BooleanLiteral:
    {BooleanLiteral} (value?='true' | 'false');

SensorCall returns SensorCall:
    sensor=('getDistance' | 'getTimestamp') '(' ')';

VariableRef returns VariableRef:
    variable=[Variable:ID];

hidden terminal WS: /\s+/;
terminal ID: /[_a-zA-Z][\w_]*/;
terminal NUMBER returns number: /[0-9]+(\.[0-9]+)?/;

hidden terminal ML_COMMENT: /\/\*[\s\S]*?\*\//;
hidden terminal SL_COMMENT: /\/\/[^\n\r]*/;
