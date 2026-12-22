export interface SessionClaims {
  sub: string;
  name: string;
  role: string;
  centerId: string;
  exp?: number;
}
