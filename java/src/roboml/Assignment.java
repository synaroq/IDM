package roboml;

public record Assignment(Variable variable, Expression value) implements Statement {}
