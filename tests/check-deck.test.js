import { describe, it, expect } from 'vitest';
import { missingEvidence } from '../scripts/evidence.mjs';

const article = 'Venus has retrograde\nrotation,   unlike most planets.';

describe('missingEvidence', () => {
  it('finds evidence across line breaks', () => {
    expect(missingEvidence({ evidence: ['retrograde rotation, unlike most'] }, article)).toEqual([]);
  });
  it('reports a sentence that is not in the article', () => {
    expect(missingEvidence({ evidence: ['Venus has two moons'] }, article)).toEqual(['Venus has two moons']);
  });
  it('reports empty evidence', () => {
    expect(missingEvidence({ evidence: [] }, article)).toHaveLength(1);
  });
});
