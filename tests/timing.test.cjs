const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../lib/types.ts'), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(js, { exports: exportsObject, Date });
const { timing, localDate } = exportsObject;
test('classifies pending follow-ups by local calendar date', () => {
  const base = { status: 'PENDING' };
  assert.equal(timing({ ...base, dueDate: '2026-01-01' }, '2026-01-02'), 'overdue');
  assert.equal(timing({ ...base, dueDate: '2026-01-02' }, '2026-01-02'), 'today');
  assert.equal(timing({ ...base, dueDate: '2026-01-03' }, '2026-01-02'), 'upcoming');
});
test('completed takes precedence over the due date', () => {
  assert.equal(timing({ status: 'COMPLETED', dueDate: '2020-01-01' }, '2026-01-02'), 'completed');
});
test('local dates use zero-padded ISO calendar format', () => {
  assert.equal(localDate(new Date(2026, 0, 2)), '2026-01-02');
});
