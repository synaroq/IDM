package roboml;

public record Rotation(RotationDirection direction, Expression angle) implements Statement {}
