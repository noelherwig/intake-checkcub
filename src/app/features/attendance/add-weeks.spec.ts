import { addWeeks } from './add-weeks';

describe('addWeeks', () => {
  it('should go one week back', () => {
    const friday = new Date(2026, 11, 11);

    const earlierDate = addWeeks(friday, -1);

    expect(earlierDate).toEqual(new Date(2026, 11, 4));
  });

  it('should go one week forward', () => {
    const friday = new Date(2026, 11, 4);

    const laterDate = addWeeks(friday, 1);

    expect(laterDate).toEqual(new Date(2026, 11, 11));
  });

  it('should go back across a year boundary', () => {
    const friday = new Date(2027, 0, 1);

    const earlierDate = addWeeks(friday, -1);

    expect(earlierDate).toEqual(new Date(2026, 11, 25));
  });

  it('should keep midnight across the start of daylight saving time', () => {
    const friday = new Date(2026, 2, 27);

    const laterDate = addWeeks(friday, 1);

    expect(laterDate).toEqual(new Date(2026, 3, 3));
  });

  it('should keep midnight across the end of daylight saving time', () => {
    const friday = new Date(2026, 9, 30);

    const earlierDate = addWeeks(friday, -1);

    expect(earlierDate).toEqual(new Date(2026, 9, 23));
  });

  it('should not change the given date', () => {
    const friday = new Date(2026, 11, 11);

    addWeeks(friday, -1);

    expect(friday).toEqual(new Date(2026, 11, 11));
  });
});
