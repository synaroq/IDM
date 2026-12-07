import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { EmptyFileSystem } from "langium";
import { parseHelper } from "langium/test";
import { createRoboMlServices } from "../../src/language/robo-ml-module.js";
import type { Model } from "../../src/language/generated/ast.js";

const parse = parseHelper<Model>(createRoboMlServices(EmptyFileSystem).RoboMl);

async function parseValid(input: string) {
    const document = await parse(input, { validation: true });
    expect(document.parseResult.lexerErrors).toHaveLength(0);
    expect(document.parseResult.parserErrors).toHaveLength(0);
    expect(document.diagnostics?.map(d => d.message)).toEqual([]);
    return document.parseResult.value;
}

describe('Parsing tests', () => {

    test('parse an empty file', async () => {
        const document = await parse('');
        expect(document.parseResult.parserErrors).toHaveLength(0);
        expect(document.parseResult.value.functions).toEqual([]);
    });

    test('parse every statement', async () => {
        const model = await parseValid(`
            let void entry () {
                var number x = 0
                x = 1
                loop 1 { Forward 1  Backward 2  Left 3  Right 4 }
                if 1 { Clock 90 } else { CounterClock 90 }
                if 1 { }
                setSpeed(150)
                helper(1, 2)
                return
            }
            let number helper (number a, boolean b) {
                b = 0
                return 1
            }
        `);

        const [entry, helper] = model.functions;
        expect(entry.body.statements.map(s => s.$type)).toEqual([
            'VariableDeclaration', 'Assignment', 'Loop', 'Condition', 'Condition',
            'SetSpeed', 'FunctionCall', 'Return'
        ]);
        expect(helper.params.map(p => `${p.type} ${p.name}`)).toEqual(['number a', 'boolean b']);
    });

    test('resolve references', async () => {
        const model = await parseValid(`
            let void entry () { var number x = 0  loop 1 { x = 1 }  later() }
            let void later () { }
        `);
        const [, loop, call] = model.functions[0].body.statements as any[];
        expect(loop.body.statements[0].variable.ref?.name).toBe('x');
        expect(call.function.ref?.name).toBe('later');
    });

    test('reject a variable used outside its block', async () => {
        const document = await parse(
            'let void entry () { loop 1 { var number x = 0 } x = 1 }', { validation: true });

        expect(document.diagnostics?.map(d => d.message).join()).toContain("named 'x'");
    });

    test.each(['exemple1', 'exemple2', 'complet'])('parse examples/%s.rob', async name => {
        await parseValid(readFileSync(`examples/${name}.rob`, 'utf-8'));
    });

    test.each([
        ['1 + 2 * 3', '(1 + (2 * 3))'],
        ['10 - 2 - 3', '((10 - 2) - 3)'],
        ['(1 + 2) * 3', '((1 + 2) * 3)'],
        ['-1 + 2', '((- 1) + 2)'],
        ['not true and false or true', '(((not true) and false) or true)'],
        ['1 + 2 < 3 * 4', '((1 + 2) < (3 * 4))'],
        ['10 - 25 in cm', '(10 - (25 cm))'],
        ['-5 mm', '(- (5 mm))'],
    ])('priority of %s', async (input, expected) => {
        const model = await parseValid(`let void entry () { var number x = ${input} }`);
        expect(show((model.functions[0].body.statements[0] as any).value)).toBe(expected);
    });

    test('return without value before a closing brace', async () => {
        await parseValid('let void entry () { var number x = 0  if true { return } x = 1 }');
    });
});

function show(e: any): string {
    switch (e.$type) {
        case 'BinaryExpression': return `(${show(e.left)} ${e.operator} ${show(e.right)})`;
        case 'UnaryExpression': return `(${e.operator} ${show(e.operand)})`;
        case 'UnitCast': return `(${show(e.value)} ${e.unit})`;
        default: return String(e.value);
    }
}
