import { Global, Module } from '@nestjs/common';
import { TokenPort } from '../../application/ports/token.port';
import { JwtTokenService } from '../services/jwtToken.service';

@Global()
@Module({
  providers: [{ provide: TokenPort, useClass: JwtTokenService }],
  exports: [TokenPort],
})
export class SecurityModule {}
