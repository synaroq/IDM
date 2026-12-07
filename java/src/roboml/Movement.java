package roboml;

public record Movement(Direction direction, Expression distance) implements Statement {}
