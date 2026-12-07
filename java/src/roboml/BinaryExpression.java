package roboml;

public record BinaryExpression(Operator operator, Expression left, Expression right) implements Expression {}
