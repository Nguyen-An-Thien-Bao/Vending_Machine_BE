import { Module, Global } from '@nestjs/common';
import { JwtTokenService } from './jwt-token.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@Global()
@Module({
  providers: [JwtTokenService, JwtAuthGuard],
  exports: [JwtTokenService, JwtAuthGuard],
})
export class JwtModule {}

