import { SessionClaims } from '../dto/sessionClaims';

export interface SignedToken {
  token: string;
  expiresIn: number;
}

export abstract class TokenPort {
  abstract sign(claims: SessionClaims, nowSeconds?: number): SignedToken;
  abstract signService(nowSeconds?: number): string;
  abstract verify(token: string, nowSeconds?: number): SessionClaims;
}
