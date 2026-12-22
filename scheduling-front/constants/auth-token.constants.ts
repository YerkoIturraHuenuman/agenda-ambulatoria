export const AUTH_STATE: { token: string | null; onUnauthorized: (() => void) | null } = {
  token: null,
  onUnauthorized: null,
};
