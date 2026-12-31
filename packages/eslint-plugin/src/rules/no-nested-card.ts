import type {TSESLint, TSESTree} from '@typescript-eslint/utils'

type MessageIds = 'nestedCard'

const UI_PACKAGE = '@greenharness/greenrack-ui'

/** The part of each component that renders its content in a portal, outside the surrounding Card. */
const PORTAL_PART: Record<string, string> = {
  Dialog: 'Portal',
  Drawer: 'Portal',
  Popover: 'Popup',
  Menu: 'Popup',
  Select: 'Popup',
  Combobox: 'Popup',
}

/**
 * Advisory: a Card inside a Card, however many elements sit between them
 * (a Stack, a .map callback). Card is identified by its import from
 * `@greenharness/greenrack-ui`, under whatever local name or as `UI.Card` of a
 * namespace import; a Card from another package is not reported. Nothing is
 * tracked across files. A Card inside a portal part (`Dialog.Portal`,
 * `Popover.Popup`, `Menu.Popup`...) is not nested in the page, so it starts a
 * fresh count. The namespace form (`UI.Dialog.Portal`) is matched through the
 * import. The named form (`Dialog.Portal`) is matched by name, not by import, so
 * a local component with the same name hides a nested Card (a missed warning),
 * and an aliased portal owner (`Dialog as Modal`, then `Modal.Portal`) still
 * warns, so name matching can give a false warning.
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

    /** The component a part belongs to: `Dialog` in `Dialog.Portal` and in `UI.Dialog.Portal`. */
    function partOwner(object: TSESTree.JSXTagNameExpression): string | undefined {
      if (object.type === 'JSXIdentifier') return object.name
      if (
        object.type === 'JSXMemberExpression' &&
        object.object.type === 'JSXIdentifier' &&
        namespaces.has(object.object.name)
      ) {
        return object.property.name
      }
      return undefined
    }

    function isPortal(node: TSESTree.JSXElement): boolean {
      const name = node.openingElement.name
      if (name.type !== 'JSXMemberExpression') return false
      const owner = partOwner(name.object)
      return (
        owner !== undefined &&
        Object.prototype.hasOwnProperty.call(PORTAL_PART, owner) &&
        PORTAL_PART[owner] === name.property.name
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
