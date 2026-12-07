import { AstUtils, DefaultScopeProvider, EMPTY_SCOPE, type AstNode, type ReferenceInfo, type Scope } from 'langium';
import { isBlock, isFunctionDecl, isVariableDeclaration } from './generated/ast.js';

/**
 * La portée par défaut de Langium accepte une variable utilisée avant sa déclaration.
 * Ici, seules sont visibles les variables déclarées plus haut et les paramètres.
 * Les appels de fonction gardent la portée par défaut.
 */
export class RoboMlScopeProvider extends DefaultScopeProvider {

    override getScope(context: ReferenceInfo): Scope {
        if (context.property !== 'variable') {
            return super.getScope(context);
        }
        // Un niveau par bloc englobant, du plus proche au plus éloigné
        const levels: AstNode[][] = [];
        let node: AstNode | undefined = context.container;
        while (node) {
            const parent: AstNode | undefined = node.$container;
            if (isBlock(parent)) {
                levels.push(parent.statements.slice(0, node.$containerIndex).filter(isVariableDeclaration));
            }
            node = parent;
        }
        levels.push(AstUtils.getContainerOfType(context.container, isFunctionDecl)?.params ?? []);

        // Construit de l'extérieur vers l'intérieur : la déclaration la plus proche l'emporte
        return levels.reduceRight<Scope>((outer, level) => this.createScopeForNodes(level, outer), EMPTY_SCOPE);
    }
}
