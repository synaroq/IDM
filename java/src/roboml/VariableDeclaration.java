package roboml;

public final class VariableDeclaration extends Variable implements Statement {
    private final Expression value;

    public VariableDeclaration(String name, Type type, Expression value) {
        super(name, type);
        this.value = value;
    }

    public Expression value() { return value; }
}
