import { SessionClaims } from '../dto/sessionClaims';

export abstract class TokenVerifierPort {
  abstract verify(token: string, nowSeconds?: number): SessionClaims;
}
