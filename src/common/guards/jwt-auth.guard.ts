import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { RequestUser } from '../types/request-user.type';
import { JwtTokenService } from 'src/modules/jwt/jwt-token.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtTokenService: JwtTokenService) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization || request.headers.Authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Authorization header is required');
    }

    // Check if token format is correct (Bearer <token>)
    if (!authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Invalid authorization header format. Expected: Bearer <token>');
    }

    const token = authHeader.substring(7);
    
    if (!token || token.trim().length === 0) {
      throw new UnauthorizedException('Token is required');
    }

    // Validate token expiration
    const validation = this.jwtTokenService.validateToken(token);
    
    if (!validation.isValid || validation.isExpired) {
      throw new UnauthorizedException(
        validation.isExpired 
          ? 'Token has expired. Please refresh your token.'
          : 'Invalid token'
      );
    }

    // Attach token and payload to request for use in controllers/services
    if (!validation.payload) {
      throw new UnauthorizedException('Invalid token payload');
    }

    request.user = {
      token,
      payload: validation.payload,
      expiresAt: validation.expiresAt,
    } as RequestUser;

    return true;
  }
}

