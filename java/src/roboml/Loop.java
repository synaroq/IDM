package roboml;

public record Loop(Expression condition, Block body) implements Statement {}
