package roboml;

/** value vaut null pour un return sans valeur. */
public record Return(Expression value) implements Statement {}
