import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFixedMoneyV2, verifyThreeWayMatchFen } from '../lib/v2-money-contract.js';

test('dsh-ap-three-way v2 fixed money and three-way match', () => {
  assert.equal(parseFixedMoneyV2('(¥1,200.50)').minorUnits, -120050n);
  const res = verifyThreeWayMatchFen({
    poAmountFen: 10000n,
    receiptAmountFen: 10000n,
    invoiceAmountFen: 10001n,
    toleranceFen: 5n,
  });
  assert.equal(res.schema, 'DomainResult/v1');
  assert.equal(res.matched, true);
});
