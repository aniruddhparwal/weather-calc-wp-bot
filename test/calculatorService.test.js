const assert = require('node:assert/strict');
const test = require('node:test');

const calculatorService = require('../services/calculatorService');

test('calculates arithmetic with operator precedence', async () => {
  const result = await calculatorService.calculate('2 + 3 * 4');

  assert.equal(result, 14);
});

test('calculates grouped arithmetic', async () => {
  const result = await calculatorService.calculate('(2 + 3) * 4');

  assert.equal(result, 20);
});

test('rejects unsupported characters', async () => {
  await assert.rejects(
    () => calculatorService.calculate('process.exit()'),
    /unsupported characters|Invalid expression syntax/
  );
});

test('rejects division by zero', async () => {
  await assert.rejects(
    () => calculatorService.calculate('10 / 0'),
    /Division by zero/
  );
});
