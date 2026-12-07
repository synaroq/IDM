package roboml;

import java.util.ArrayList;
import java.util.List;

/** Classe mutable : le corps est rempli après coup, pour qu'un appel puisse viser une fonction pas encore définie. */
public final class Function {
    private final String name;
    private final Type returnType;
    private final List<Param> params = new ArrayList<>();
    private final Block body = new Block(new ArrayList<>());

    public Function(String name, Type returnType) {
        this.name = name;
        this.returnType = returnType;
    }

    public String name() { return name; }
    public Type returnType() { return returnType; }
    public List<Param> params() { return params; }
    public Block body() { return body; }
}
