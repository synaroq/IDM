package roboml;

/** elseBlock vaut null s'il n'y a pas de else ("else" est un mot réservé en Java). */
public record Condition(Expression condition, Block thenBlock, Block elseBlock) implements Statement {}
