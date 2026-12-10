import {RuleTester} from '@typescript-eslint/rule-tester'
import {noNestedCard} from '../src/rules/no-nested-card.js'

const tester = new RuleTester({
  languageOptions: {
    parserOptions: {ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: {jsx: true}},
  },
})

const ui = "import {Card, Stack} from '@greenharness/greenrack-ui'\n"

tester.run('no-nested-card', noNestedCard, {
  valid: [
    {code: `${ui}const a = <Card><Stack><p>x</p></Stack></Card>`},
    {code: `${ui}const a = <div><Card>a</Card><Card>b</Card></div>`},
    {
      code: "import {Card} from 'other-lib'\nconst a = <Card><Card>x</Card></Card>",
    },
    {code: 'const a = <Card><Card>x</Card></Card>'},
    {code: `${ui}const a = <Card><Dialog.Popup><Card>x</Card></Dialog.Popup></Card>`},
    {
      code: "import type {Card} from '@greenharness/greenrack-ui'\nconst a = <Card><Card>x</Card></Card>",
    },
  ],
  invalid: [
    {
      code: `${ui}const a = <Card><Menu.Trigger><Card>x</Card></Menu.Trigger></Card>`,
      errors: [{messageId: 'nestedCard'}],
    },
    {
      code: `${ui}const a = <><Card><Card>x</Card></Card><Card>y</Card></>`,
      errors: [{messageId: 'nestedCard'}],
    },
    {
      code: "import * as UI from '@greenharness/greenrack-ui'\nconst a = <UI.Card><UI.Card>x</UI.Card></UI.Card>",
      errors: [{messageId: 'nestedCard'}],
    },
    {
      code: `${ui}const a = <Card><Dialog.Popup>y</Dialog.Popup><Card>x</Card></Card>`,
      errors: [{messageId: 'nestedCard'}],
    },
    {
      code: `${ui}const a = <Card><Card>x</Card></Card>`,
      errors: [{messageId: 'nestedCard'}],
    },
    {
      code: `${ui}const a = <Card><Stack><Card>x</Card></Stack></Card>`,
      errors: [{messageId: 'nestedCard'}],
    },
    {
      code: "import {Card as Panel} from '@greenharness/greenrack-ui'\nconst a = <Panel><Panel>x</Panel></Panel>",
      errors: [{messageId: 'nestedCard'}],
    },
    {
      code: `${ui}const a = <Card>{items.map((i) => <Card key={i}>{i}</Card>)}</Card>`,
      errors: [{messageId: 'nestedCard'}],
    },
  ],
})
