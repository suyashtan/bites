import { describe, it, expect } from 'vitest';
import { weekId, shouldPromptPlan } from '../src/lib/week.js';

// 2026-12-04 is a Friday.
const at = (y, m, d, h = 12, min = 0) => new Date(y, m - 1, d, h, min);

describe('weekId', () => {
  it('Friday 17:59 still belongs to the previous week', () => expect(weekId(at(2026, 12, 4, 17, 59))).toBe('2026-11-27'));
  it('Friday 18:00 starts a new week', () => expect(weekId(at(2026, 12, 4, 18, 0))).toBe('2026-12-04'));
  it('Saturday and Monday share the Friday week', () => {
    expect(weekId(at(2026, 12, 5))).toBe('2026-12-04');
    expect(weekId(at(2026, 12, 7))).toBe('2026-12-04');
  });
  it('Thursday night is the last moment of the week', () => expect(weekId(at(2026, 12, 10, 23, 59))).toBe('2026-12-04'));
  it('Friday morning is still the old week', () => expect(weekId(at(2026, 12, 11, 9))).toBe('2026-12-04'));
  it('crosses a year boundary', () => {
    expect(weekId(at(2026, 12, 31))).toBe('2026-12-25'); // Thursday, week began Dec 25
    expect(weekId(at(2027, 1, 2))).toBe('2027-01-01');  // Saturday, week began Fri Jan 1
  });
  it('is stable across a DST change (US spring forward 2026-03-08)', () => {
    expect(weekId(at(2026, 3, 9))).toBe('2026-03-06');
    expect(weekId(at(2026, 3, 13, 18, 0))).toBe('2026-03-13');
  });
});

describe('shouldPromptPlan', () => {
  const now = at(2026, 12, 5);
  it('prompts when there is no deck', () => expect(shouldPromptPlan(now, null)).toBe(true));
  it('prompts when the deck is from an earlier week', () => expect(shouldPromptPlan(now, { weekId: '2026-11-27' })).toBe(true));
  it('does not prompt when this week already has a deck', () => expect(shouldPromptPlan(now, { weekId: '2026-12-04' })).toBe(false));
});
