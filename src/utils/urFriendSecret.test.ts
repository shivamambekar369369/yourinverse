import test from 'node:test';
import assert from 'node:assert/strict';
import { registerCompanionTap } from './urFriendSecret';

test('registerCompanionTap triggers hidden themes on 3 rapid taps and resets buffer', () => {
  const t1 = registerCompanionTap([], 1000, 3, 1500);
  assert.equal(t1.triggered, false);
  assert.equal(t1.count, 1);

  const t2 = registerCompanionTap(t1.timestamps, 1400, 3, 1500);
  assert.equal(t2.triggered, false);
  assert.equal(t2.count, 2);

  const t3 = registerCompanionTap(t2.timestamps, 1900, 3, 1500);
  assert.equal(t3.triggered, true);
  assert.deepEqual(t3.timestamps, []);
  assert.equal(t3.count, 3);
});

test('registerCompanionTap expires stale taps outside the rolling window', () => {
  const t1 = registerCompanionTap([], 1000, 3, 1500);
  const t2 = registerCompanionTap(t1.timestamps, 1800, 3, 1500);
  // 4000ms is > 1500ms past both 1000 and 1800, so it starts over at 1
  const t3 = registerCompanionTap(t2.timestamps, 4000, 3, 1500);
  assert.equal(t3.triggered, false);
  assert.equal(t3.count, 1);
});
