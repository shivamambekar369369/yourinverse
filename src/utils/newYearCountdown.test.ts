import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeNewYearCountdown } from './newYearCountdown.ts';

describe('computeNewYearCountdown', () => {
  it('computes accurate countdown before midnight on Dec 31, 2026', () => {
    const sample = new Date(2026, 11, 30, 22, 30, 15, 0);
    const state = computeNewYearCountdown(sample);
    assert.equal(state.targetYear, 2027);
    assert.equal(state.isNewYearDay, false);
    assert.equal(state.days, 1);
    assert.equal(state.hours, 1);
    assert.equal(state.minutes, 29);
    assert.equal(state.seconds, 45);
    assert.equal(state.label, '1d 01h 29m 45s');
  });

  it('switches to New Year celebration mode on January 1st', () => {
    const newYear = new Date(2027, 0, 1, 0, 5, 0, 0);
    const state = computeNewYearCountdown(newYear);
    assert.equal(state.targetYear, 2027);
    assert.equal(state.isNewYearDay, true);
    assert.equal(state.label, 'HAPPY NEW YEAR 2027');
  });
});
