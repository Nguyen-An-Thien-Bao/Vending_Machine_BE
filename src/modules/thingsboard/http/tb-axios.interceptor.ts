import { Injectable } from '@nestjs/common';
import { AxiosInstance } from 'axios';

@Injectable()
export class TbAxiosInterceptor {
  setup(axios: AxiosInstance) {
    // REQUEST: attach token from config headers (passed from TbHttpService)
    axios.interceptors.request.use((config) => {
      // Token is passed through config.headers.Authorization from TbHttpService
      // If there is a token in headers, ensure the format is correct
      const authHeader = config.headers.Authorization;
      if (authHeader && typeof authHeader === 'string') {
        // Ensure the format is correct: "Bearer <token>"
        if (!authHeader.startsWith('Bearer ')) {
          config.headers.Authorization = authHeader.startsWith('Bearer')
            ? authHeader
            : `Bearer ${authHeader}`;
        }
      }
      return config;
    });
  }
}