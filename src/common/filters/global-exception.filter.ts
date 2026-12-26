import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AxiosError } from 'axios';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number;
    let message: string;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      message =
        typeof res === 'string'
          ? res
          : (res as any).message || 'Unexpected error occurred';
    } else if ((exception as AxiosError).isAxiosError) {
      const axiosErr = exception as AxiosError;
      status = axiosErr.response?.status || HttpStatus.INTERNAL_SERVER_ERROR;
      message = (axiosErr.response?.data as any).message || axiosErr.message;
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = exception.message || 'Internal server error';
    }

    response.status(status).json({
      status_code: status,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}