import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { RuleTester } from 'eslint';

const require = createRequire(import.meta.url);
const rule = require('./template-no-logic.js');
const { templateParser } = require('angular-eslint');

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({ languageOptions: { parser: templateParser } });

ruleTester.run('template-no-logic', rule, {
  valid: [
    { name: 'a signal read', code: '<p>{{ members().length }} members</p>' },
    { name: 'a signal read on a property', code: '@if (memberList.isLoading()) {<p>Loading</p>}' },
    { name: 'a safe signal read', code: '<p>{{ user?.name() }}</p>' },
    { name: 'a pipe with an argument', code: "<p>{{ meetingDate | date: 'EEEE' }}</p>" },
    {
      name: 'an event binding with an argument',
      code: '<button (click)="togglePresence(member.id)">Tap</button>',
    },
    {
      name: 'an output binding with $event',
      code: '<button (stateChange)="setState($event)">Tap</button>',
    },
    {
      name: 'a property binding with a signal read',
      code: '<button [disabled]="isSaving()"></button>',
    },
  ],
  invalid: [
    {
      name: 'a method call with an argument on a signal',
      code: '<p>{{ presentMemberIds().has(memberId) }}</p>',
      errors: [{ messageId: 'callWithArguments' }],
    },
    {
      name: 'a function call with an argument',
      code: '<p>{{ formatDate(date) }}</p>',
      errors: [{ messageId: 'callWithArguments' }],
    },
    {
      name: 'a call with an argument in a property binding',
      code: '<button [disabled]="isLocked(member)"></button>',
      errors: [{ messageId: 'callWithArguments' }],
    },
    {
      name: 'a call with an argument in a control flow block',
      code: '@if (hasMember(memberId)) {<p>Yes</p>}',
      errors: [{ messageId: 'callWithArguments' }],
    },
    {
      name: 'a method call without arguments on the result of a call',
      code: '<p>{{ presentMemberIds().values() }}</p>',
      errors: [{ messageId: 'chainedCall' }],
    },
  ],
});
