import { describe, it, expect } from 'vitest';
import { monthGrid, iso, parseISO, weekDays, pillarMix, rates, toCSV, inRange } from '../../07-creative-studio/shared/calendar-utils.js';

describe('calendar utilities', () => {
  it('builds Monday-first month grids covering every day', () => {
    const weeks = monthGrid(2027, 0); // January 2027 starts on a Friday
    expect(iso(weeks[0][0])).toBe('2026-12-28');
    expect(weeks[0][0].getDay()).toBe(1);
    const days = weeks.flat().map(iso);
    expect(days).toContain('2027-01-01');
    expect(days).toContain('2027-01-31');
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks).toHaveLength(5);
  });
  it('handles a month that starts on Monday', () => {
    const weeks = monthGrid(2027, 1); // February 2027 starts on a Monday
    expect(iso(weeks[0][0])).toBe('2027-02-01');
    expect(weeks).toHaveLength(4);
  });
  it('round-trips ISO dates in local time', () => { expect(iso(parseISO('2027-03-09'))).toBe('2027-03-09'); });
  it('returns the week of a date', () => { expect(weekDays(parseISO('2027-01-06')).map(iso)[0]).toBe('2027-01-04'); });
  it('checks ranges', () => { expect(inRange('2027-01-04', '2027-01-04', '2027-01-31')).toBe(true); expect(inRange(null, 'a', 'z')).toBe(false); });
  it('compares pillar mix with targets', () => {
    const pillars = [{ id: 'a', name: 'A', share: 50 }, { id: 'b', name: 'B', share: 50 }];
    const items = [{ pillar: 'a', date: '2027-01-02' }, { pillar: 'a', date: '2027-01-03' }, { pillar: 'b', date: '2027-01-04' }, { pillar: 'b', date: null }];
    const mix = pillarMix(items, pillars, '2027-01-01', '2027-01-31');
    expect(mix.find((m) => m.id === 'a')).toMatchObject({ count: 2, actual: 67, target: 50 });
  });
  it('computes engagement and save rates', () => {
    expect(rates({ reach: 1000, likes: 50, comments: 5, saves: 30, shares: 15 })).toEqual({ engagement: 10, saves: 3, shares: 1.5 });
    expect(rates({}).engagement).toBeNull();
  });
  it('writes CSV with quoting', () => {
    expect(toCSV([{ a: 'x, y', b: ['#a', '#b'] }], [{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }])).toBe('A,B\n"x, y",#a #b');
  });
});
