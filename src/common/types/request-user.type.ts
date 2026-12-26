import { JwtPayload } from './jwt-payload.type';

export interface RequestUser {
  token: string;
  payload: JwtPayload;
  expiresAt?: Date;
}

