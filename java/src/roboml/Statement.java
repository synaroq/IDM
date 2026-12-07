package roboml;

public sealed interface Statement
        permits VariableDeclaration, Assignment, Loop, Condition, Movement, Rotation, SetSpeed, Return, FunctionCall {}
