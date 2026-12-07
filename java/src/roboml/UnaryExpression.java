package roboml;

public record UnaryExpression(UnaryOperator operator, Expression operand) implements Expression {}
