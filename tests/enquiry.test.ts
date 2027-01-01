import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diagramErrors } from '../src/lib/diagram.ts';
import { compose, mailLink } from '../src/lib/enquiry.ts';

test('an enquiry lists only the answers that were given', () => {
  const { subject, body } = compose({ name: ' Asha ', company: 'Müller & Co', engagement: 'AI consulting', budget: '  ', requirements: 'One\nTwo' });
  assert.equal(subject, 'AI consulting enquiry from Müller & Co');
  assert.equal(body, 'Project requirements: One\nTwo\nName: Asha\nCompany: Müller & Co\nType of engagement: AI consulting');
});

test('the subject names the service a visitor came from', () => {
  assert.equal(compose({ name: 'Asha' }, 'Computer vision').subject, 'Computer vision enquiry from Asha');
  assert.equal(compose({ name: 'Asha', engagement: '' }).subject, 'Project enquiry from Asha');
});

test('a mail link survives symbols, line breaks and other alphabets', () => {
  const enquiry = compose({ name: 'A', company: 'R&D #1?', requirements: 'مرحبا\n100% & more' });
  const link = new URL(mailLink('me@example.com', enquiry)!);
  assert.equal(link.pathname, 'me@example.com');
  assert.equal(link.searchParams.get('subject'), enquiry.subject);
  assert.equal(link.searchParams.get('body')!.replaceAll('\r\n', '\n'), enquiry.body);
});

test('an enquiry too long for some mail apps is refused, never cut', () => {
  assert.equal(mailLink('me@example.com', compose({ name: 'A', requirements: 'long '.repeat(500) })), null);
});

test('a diagram with a bad route is reported', () => {
  const nodes = { a: { label: 'A', col: 0, row: 0 }, b: { label: 'B', col: 1, row: 0 } };
  const route = (...ids: string[]) => ({ columns: ['1', '2'], nodes, routes: [{ name: 'r', steps: ids.map((at) => ({ at, text: '' })) }] });
  assert.deepEqual(diagramErrors(route('a', 'b')), []);
  assert.equal(diagramErrors(route('a', 'typo')).length, 1);
  assert.equal(diagramErrors(route('b', 'a')).length, 1);
});
