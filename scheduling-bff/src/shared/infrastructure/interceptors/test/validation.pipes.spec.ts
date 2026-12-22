import { BadRequestException } from '@nestjs/common';
import { ParseIdPipe } from '../pipes/parseId.pipe';

describe('ParseIdPipe', () => {
  const pipe = new ParseIdPipe();

  it('accepts a whole number', () => {
    expect(pipe.transform('12')).toBe(12);
  });

  it('rejects text and ids out of range', () => {
    expect(() => pipe.transform('abc')).toThrow(BadRequestException);
    expect(() => pipe.transform('99999999999999999999')).toThrow(BadRequestException);
  });
});
