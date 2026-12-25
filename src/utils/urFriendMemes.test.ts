import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  STUDENT_MEME_DROPS,
  pickFreshStudentLine,
  pickRandomStudentMeme,
} from './urFriendMemes.ts';

describe('urFriendMemes pure utilities', () => {
  it('contains fresh student-based Gen-Z texts with zero Doomsday references', () => {
    assert.equal(STUDENT_MEME_DROPS.length >= 20, true);
    const forbidden = /doomsday|victor von doom|battleworld|tva|latveria|reed richards|incursion|secret wars|russo|peggy|magneto|gambit|doctor strange/i;
    for (const line of STUDENT_MEME_DROPS) {
      assert.equal(line.trim().length > 10, true);
      assert.equal(forbidden.test(line), false, `Unexpected Doomsday reference in: ${line}`);
    }
  });

  it('avoids repeating the exact previous meme index when multiple exist', () => {
    const first = pickRandomStudentMeme(null, () => 0);
    assert.equal(first.index, 0);

    const second = pickRandomStudentMeme(0, () => 0);
    assert.notEqual(second.index, 0);
    assert.equal(second.text, STUDENT_MEME_DROPS[second.index]);
  });

  it('cycles through every line before repeating and skips immediate repeat on reset', () => {
    let seen: number[] = [];
    let lastIndex: number | null = null;
    const total = STUDENT_MEME_DROPS.length;

    for (let i = 0; i < total; i += 1) {
      const pick = pickFreshStudentLine(seen, lastIndex, () => 0);
      assert.equal(seen.includes(pick.index), false);
      seen = pick.seenIndices;
      lastIndex = pick.index;
    }

    assert.equal(seen.length, total);

    const nextCycle = pickFreshStudentLine(seen, lastIndex, () => 0);
    assert.notEqual(nextCycle.index, lastIndex);
    assert.deepEqual(nextCycle.seenIndices, [nextCycle.index]);
  });
});
