import { Global, Module } from '@nestjs/common';
import { TokenVerifierPort } from '../../application/ports/tokenVerifier.port';
import { JwtTokenVerifier } from '../services/jwtTokenVerifier';

@Global()
@Module({
  providers: [{ provide: TokenVerifierPort, useClass: JwtTokenVerifier }],
  exports: [TokenVerifierPort],
})
export class SecurityModule {}
