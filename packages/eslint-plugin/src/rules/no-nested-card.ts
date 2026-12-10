import type {TSESLint, TSESTree} from '@typescript-eslint/utils'

type MessageIds = 'nestedCard'

const UI_PACKAGE = '@greenharness/greenrack-ui'

/**
 * Advisory: a Card inside a Card, however many elements sit between them
 * (a Stack, a .map callback). Card is identified by its import from
 * `@greenharness/greenrack-ui`, under whatever local name; a Card from another
 * package is not reported. Nothing is tracked across files.
 */
export const noNestedCard: TSESLint.RuleModule<MessageIds, []> = {
  defaultOptions: [],
  meta: {
    type: 'suggestion',
    docs: {description: 'Warn on a Card rendered inside another Card'},
    schema: [],
    messages: {
      nestedCard: 'Card inside Card. Flatten one level or use Stack. See guide:ui/composition',
    },
  },
  create(context) {
    const cardNames = new Set<string>()
    let depth = 0

    function isCard(node: TSESTree.JSXElement): boolean {
      const name = node.openingElement.name
      return name.type === 'JSXIdentifier' && cardNames.has(name.name)
    }

    return {
      ImportDeclaration(node: TSESTree.ImportDeclaration) {
        if (node.source.value !== UI_PACKAGE) return
        for (const specifier of node.specifiers) {
          if (
            specifier.type === 'ImportSpecifier' &&
            specifier.imported.type === 'Identifier' &&
            specifier.imported.name === 'Card'
          ) {
            cardNames.add(specifier.local.name)
          }
        }
      },
      JSXElement(node: TSESTree.JSXElement) {
        if (!isCard(node)) return
        if (depth > 0) context.report({node: node.openingElement.name, messageId: 'nestedCard'})
        depth++
      },
      'JSXElement:exit'(node: TSESTree.JSXElement) {
        if (isCard(node)) depth--
      },
    }
  },
}
