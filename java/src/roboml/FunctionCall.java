package roboml;

import java.util.List;

public record FunctionCall(Function function, List<Expression> args) implements Statement, Expression {}
