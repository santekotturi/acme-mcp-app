// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import { createMemoryStore, type SalesFocus } from '@acme/core';
import { salesRegions } from '../../core/src/capabilities/sales.ts';
import { Sales } from '../src/cards/Sales.tsx';

const host = { callTool: vi.fn(), ask: vi.fn() };
const root = document.body.appendChild(document.createElement('div'));
async function show(focus: SalesFocus, blocks?: string[]) {
  const data = await salesRegions.handler(
    {
      principal: { id: 'demo', email: 'demo@example.org', roles: ['sales'] },
      store: createMemoryStore([]),
      via: 'card',
      now: () => new Date(),
    },
    salesRegions.input.parse({ focus, blocks }),
  );
  act(() => render(<Sales explorer={data.explorer!} host={host} />, root));
}
function click(name: string) {
  const button = [...root.querySelectorAll('button')].find((b) => b.textContent?.includes(name));
  expect(button, name).toBeDefined();
  act(() => button!.click());
}
function input(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  act(() => {
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
afterEach(() => {
  render(null, root);
  expect(host.callTool).not.toHaveBeenCalled();
  expect(host.ask).not.toHaveBeenCalled();
});
it('opens inline without fullscreen, drills into city data and preserves a saved scenario across new results', async () => {
  await show('regions');
  click('Explore');
  click('Explore West');
  click('San Francisco');
  expect(root.textContent).toContain('32.9%');
  click('Back');
  expect(root.textContent).toContain('95%');
  click('What if');
  expect(root.textContent).toContain('$436k');
  expect(root.textContent).toContain('9.0%');
  input(root.querySelector('input')!, '10');
  expect(root.textContent).toContain('$450k');
  click('Save for board');
  await show('attention');
  click('Overview');
  expect(root.textContent).toContain('$450k');
  click('Reopen');
  expect(root.querySelector('input')!.value).toBe('10');
});
it('expands Portland, selects accounts by value and invalidates local approval after editing', async () => {
  await show('attention');
  click('Portland');
  click('7 accounts');
  click('Select top five');
  expect(root.querySelectorAll('input:checked')).toHaveLength(5);
  act(() => root.querySelector('input')!.click());
  expect(root.textContent).toContain('4 selected');
  click('Select top five');
  click('Draft follow-ups');
  input(root.querySelector('textarea')!, 'Personalized message');
  click('Northline');
  expect(root.querySelector('textarea')!.value).toContain('Hi Kai');
  click('Cedar');
  expect(root.querySelector('textarea')!.value).toBe('Personalized message');
  click('Approve 5');
  expect(root.textContent).toContain('Approved locally');
  input(root.querySelector('textarea')!, 'Changed');
  expect(root.textContent).toContain('Approve 5');
  click('Back');
  expect(root.querySelectorAll('input:checked')).toHaveLength(5);
});
it('renders an ordered composition and moves to drafts directly from a new tool result', async () => {
  await show('growth', ['trend', 'table', 'trend', 'insight']);
  expect([...root.querySelectorAll('[data-block]')].map((el) => el.getAttribute('data-block'))).toEqual([
    'trend',
    'table',
    'insight',
  ]);
  await show('drafts');
  expect(root.textContent).toContain('Approve 5');
});
