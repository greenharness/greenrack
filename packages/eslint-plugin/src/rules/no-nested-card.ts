import type {TSESLint, TSESTree} from '@typescript-eslint/utils'

type MessageIds = 'nestedCard'

const UI_PACKAGE = '@greenharness/greenrack-ui'

/** Parts that render their content outside the surrounding Card (a portal). */
/** The parts of those components that hold the content that portals. */
const PORTAL_CONTENT = new Set(['Popup', 'Portal', 'Content'])
const PORTAL_PARTS = new Set(['Dialog', 'Drawer', 'Popover', 'Menu', 'Select', 'Combobox'])

/**
 * Advisory: a Card inside a Card, however many elements sit between them
 * (a Stack, a .map callback). Card is identified by its import from
 * `@greenharness/greenrack-ui`, under whatever local name or as `UI.Card` of a
 * namespace import; a Card from another package is not reported. Nothing is
 * tracked across files. A Card inside a portal part (`Dialog.Popup`,
 * `Popover.Popup`, `Menu.Popup`...; matched by name, not import) is not nested in the page, so it starts a fresh count.
 */
export const noNestedCard: TSESLint.RuleModule<MessageIds, []> = {
  defaultOptions: [],
  meta: {
    type: 'suggestion',
    docs: {description: 'Warn on a Card rendered inside another Card'},
    schema: [],
    messages: {
      nestedCard:
        'Card inside Card: flatten one level or group with Stack. Run: greenrack guide:ui/composition',
    },
  },
  create(context) {
    const cardNames = new Set<string>()
    const namespaces = new Set<string>()
    const saved: number[] = []
    let depth = 0

    function isCard(node: TSESTree.JSXElement): boolean {
      const name = node.openingElement.name
      if (name.type === 'JSXIdentifier') return cardNames.has(name.name)
      return (
        name.type === 'JSXMemberExpression' &&
        name.object.type === 'JSXIdentifier' &&
        namespaces.has(name.object.name) &&
        name.property.name === 'Card'
      )
    }

    function isPortal(node: TSESTree.JSXElement): boolean {
      const name = node.openingElement.name
      return (
        name.type === 'JSXMemberExpression' &&
        name.object.type === 'JSXIdentifier' &&
        PORTAL_PARTS.has(name.object.name) &&
        PORTAL_CONTENT.has(name.property.name)
      )
    }

    return {
      ImportDeclaration(node: TSESTree.ImportDeclaration) {
        if (node.source.value !== UI_PACKAGE || node.importKind === 'type') return
        for (const specifier of node.specifiers) {
          if (specifier.type === 'ImportNamespaceSpecifier') namespaces.add(specifier.local.name)
          if (
            specifier.type === 'ImportSpecifier' &&
            specifier.importKind !== 'type' &&
            specifier.imported.type === 'Identifier' &&
            specifier.imported.name === 'Card'
          ) {
            cardNames.add(specifier.local.name)
          }
        }
      },
      JSXElement(node: TSESTree.JSXElement) {
        if (isPortal(node)) {
          saved.push(depth)
          depth = 0
          return
        }
        if (!isCard(node)) return
        if (depth > 0) context.report({node: node.openingElement.name, messageId: 'nestedCard'})
        depth++
      },
      'JSXElement:exit'(node: TSESTree.JSXElement) {
        if (isPortal(node)) depth = saved.pop() ?? 0
        else if (isCard(node)) depth--
      },
    }
  },
}
