package roboml;

public sealed interface Expression
        permits NumberLiteral, BooleanLiteral, VariableRef, BinaryExpression, UnaryExpression, UnitCast, SensorCall, FunctionCall {}
