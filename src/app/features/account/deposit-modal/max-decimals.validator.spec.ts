import { FormControl } from '@angular/forms';
import { maxDecimals } from './max-decimals.validator';

describe('maxDecimals', () => {
  const validate = (value: number | null) => maxDecimals(2)(new FormControl(value));

  it.each([null, 10, 10.5, 10.55])('accepts %s', (value) => {
    expect(validate(value)).toBeNull();
  });

  it('rejects more than the allowed decimals', () => {
    expect(validate(10.555)).toEqual({ maxDecimals: { max: 2, actual: 3 } });
  });
});
