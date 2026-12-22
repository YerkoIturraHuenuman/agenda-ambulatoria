import { postgresError } from '../dbErrors';

describe('postgresError', () => {
  it('reads the exclusion (R6) with the constraint name', () => {
    const error = {
      code: 'P2039',
      meta: {
        driverAdapterError: {
          cause: {
            originalCode: '23P01',
            originalMessage: 'conflicting key value violates exclusion constraint "room_appointments_no_overlap"',
          },
        },
      },
    };
    expect(postgresError(error)).toEqual({ code: '23P01', constraint: 'room_appointments_no_overlap' });
  });

  it('translates Prisma codes for unique and foreign key', () => {
    expect(postgresError({ code: 'P2002', meta: { driverAdapterError: { cause: { constraint: { index: 'users_pkey' } } } } })).toEqual({
      code: '23505',
      constraint: 'users_pkey',
    });
    expect(postgresError({ code: 'P2003' })?.code).toBe('23503');
  });

  it('in raw SQL it finds the SQLSTATE even when it comes as P2010', () => {
    expect(postgresError({ code: 'P2010', meta: { driverAdapterError: { cause: { originalCode: '23000' } } } })?.code).toBe('23000');
  });

  it('an error that is not from Postgres is not interpreted', () => {
    expect(postgresError(new Error('other'))).toBeNull();
    expect(postgresError(null)).toBeNull();
  });
});
