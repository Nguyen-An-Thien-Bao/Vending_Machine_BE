import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  data: T;
  status_code: number;
  message: string;
  [key: string]: any;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    const ctx = context.switchToHttp();
    const res = ctx.getResponse(); // Express response object

    return next.handle().pipe(
      map((data) => ({
        status_code: res.statusCode,
        message: 'Success',
        data,
      })),
    );
  }
}

