import { describe, expect, test } from "vitest";
import { EmptyFileSystem } from "langium";
import { parseHelper } from "langium/test";
import { createRoboMlServices } from "../../src/language/robo-ml-module.js";

const parse = parseHelper(createRoboMlServices(EmptyFileSystem).RoboMl);

async function diagnostics(input: string) {
    const document = await parse(input, { validation: true });
    expect(document.parseResult.parserErrors).toHaveLength(0);
    return document.diagnostics?.map(d => `${d.severity === 1 ? 'erreur' : 'avertissement'}: ${d.message}`) ?? [];
}

describe('Validation', () => {

    test('fonction entry manquante', async () => {
        expect(await diagnostics('let void main () {}')).toEqual([
            "erreur: Il manque la fonction 'entry', point de départ du programme."
        ]);
    });

    test("mauvais nombre d'arguments, en instruction et en expression", async () => {
        expect(await diagnostics(`
            let void entry () { f()  var number x = f(1, 2) }
            let number f (number a) { return a }
        `)).toEqual([
            "erreur: 'f' attend 1 argument(s), 0 fourni(s).",
            "erreur: 'f' attend 1 argument(s), 2 fourni(s)."
        ]);
    });

    test('noms qui ne sont pas en camelCase', async () => {
        expect(await diagnostics(`
            let void entry () { var number My_var = 0 }
            let void Do_it (number A) {}
        `)).toHaveLength(3);
    });
});
