import type { ValidationAcceptor, ValidationChecks } from 'langium';
import type { FunctionCall, FunctionDecl, Model, Param, RoboMlAstType, VariableDeclaration } from './generated/ast.js';
import type { RoboMlServices } from './robo-ml-module.js';

/**
 * Register custom validation checks.
 */
export function registerValidationChecks(services: RoboMlServices) {
    const registry = services.validation.ValidationRegistry;
    const validator = services.validation.RoboMlValidator;
    const checks: ValidationChecks<RoboMlAstType> = {
        Model: validator.checkEntryExists,
        FunctionCall: validator.checkArgumentCount,
        FunctionDecl: validator.checkCamelCase,
        Param: validator.checkCamelCase,
        VariableDeclaration: validator.checkCamelCase
    };
    registry.register(checks, validator);
}

/**
 * Implementation of custom validations.
 */
export class RoboMlValidator {

    checkEntryExists(model: Model, accept: ValidationAcceptor): void {
        if (!model.functions.some(f => f.name === 'entry')) {
            accept('error', "Il manque la fonction 'entry', point de départ du programme.", { node: model });
        }
    }

    checkArgumentCount(call: FunctionCall, accept: ValidationAcceptor): void {
        const target = call.function.ref;
        // Fonction inconnue : Langium signale déjà l'erreur de référence
        if (target && target.params.length !== call.args.length) {
            accept('error', `'${target.name}' attend ${target.params.length} argument(s), ${call.args.length} fourni(s).`,
                { node: call, property: 'function' });
        }
    }

    checkCamelCase(node: FunctionDecl | Param | VariableDeclaration, accept: ValidationAcceptor): void {
        if (node.name && !/^[a-z][a-zA-Z0-9]*$/.test(node.name)) {
            accept('warning', `'${node.name}' devrait être écrit en camelCase.`, { node, property: 'name' });
        }
    }
}
