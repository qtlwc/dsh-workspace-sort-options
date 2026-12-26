import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

let findViewOptionsMenuParts;
runInNewContext(readFileSync(new URL('../client.js', import.meta.url), 'utf8'), {
  window: { __ModuleLoader__: { load: ({ factory }) => {
    ({ findViewOptionsMenuParts } = factory(() => ({})).__test__);
  } } },
});

test('recognizes both generations of Russian view options', () => {
  const versions = [
    ['Сортировать по', 'Фильтровать сессии', 'Вручную'],
    ['Заказать по', 'Фильтровать сеансы', 'Руководство'],
  ];
  for (const [orderLabel, filterLabel, manualLabel] of versions) {
    const attributes = { role: 'menu', 'data-anchor-align': 'end', 'data-anchor-side': 'bottom' };
    const headings = ['Группировать по', orderLabel, filterLabel].map((textContent) => ({ textContent }));
    const manualBtn = { textContent: manualLabel, hasAttribute: () => false };
    const updatedBtn = { textContent: 'Последнее обновление', hasAttribute: () => false };
    const parts = findViewOptionsMenuParts({
      getAttribute: (name) => attributes[name],
      querySelectorAll: (selector) => selector === '[role="presentation"]' ? headings : [manualBtn, updatedBtn],
    });
    assert.equal(parts?.manualBtn, manualBtn);
    assert.equal(parts?.updatedBtn, updatedBtn);
  }
});
