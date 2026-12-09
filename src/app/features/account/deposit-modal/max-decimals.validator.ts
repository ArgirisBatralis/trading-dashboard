import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Rejects numbers with more fractional digits than allowed (e.g. cents for currency). */
export function maxDecimals(max: number): ValidatorFn {
  return (control: AbstractControl<number | null>): ValidationErrors | null => {
    const value = control.value;
    if (value === null || value === undefined || !Number.isFinite(value)) return null;

    const decimals = value.toString().split('.')[1]?.length ?? 0;
    return decimals > max ? { maxDecimals: { max, actual: decimals } } : null;
  };
}
