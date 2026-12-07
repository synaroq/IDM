package roboml;

public abstract class Variable {
    private final String name;
    private final Type type;

    protected Variable(String name, Type type) {
        this.name = name;
        this.type = type;
    }

    public String name() { return name; }
    public Type type() { return type; }
}
