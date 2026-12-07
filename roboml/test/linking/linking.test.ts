import { describe, expect, test } from "vitest";
import { EmptyFileSystem } from "langium";
import { parseHelper } from "langium/test";
import { createRoboMlServices } from "../../src/language/robo-ml-module.js";

const parse = parseHelper(createRoboMlServices(EmptyFileSystem).RoboMl);

async function errors(input: string) {
    const document = await parse(input, { validation: true });
    expect(document.parseResult.parserErrors).toHaveLength(0);
    return document.diagnostics?.map(d => d.message) ?? [];
}

describe('Portées', () => {

    test.each([
        ['une fonction définie plus bas', 'let void entry () { later() } let void later () {}'],
        ['un paramètre', 'let void entry () {} let void f (number a) { Forward a  loop true { a = 1 } }'],
        ['une variable du bloc englobant', 'let void entry () { var number x = 0  loop true { x = 1 } }'],
        ['le même nom dans deux blocs', 'let void entry () { if true { var number x = 0 } else { var number x = 1 } }'],
    ])('accepte %s', async (_, input) => {
        expect(await errors(input)).toEqual([]);
    });

    test.each([
        ["une variable hors de son bloc", 'let void entry () { loop true { var number x = 0 } x = 1 }'],
        ["une variable avant sa déclaration", 'let void entry () { x = 1  var number x = 0 }'],
        ["une variable dans sa propre valeur", 'let void entry () { var number x = x }'],
        ["une variable d'une autre fonction", 'let void entry () { var number x = 0 } let void f () { x = 1 }'],
    ])('refuse %s', async (_, input) => {
        expect(await errors(input)).toEqual([expect.stringContaining("named 'x'")]);
    });
});
