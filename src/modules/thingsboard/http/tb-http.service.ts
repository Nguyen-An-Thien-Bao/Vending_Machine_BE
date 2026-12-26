import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { TbAxiosInterceptor } from './tb-axios.interceptor';

@Injectable()
export class TbHttpService {
  constructor(
    private readonly http: HttpService,
    interceptor: TbAxiosInterceptor,
  ) {
    const axios = this.http.axiosRef;

    // ✅ Default headers
    axios.defaults.headers.common['Content-Type'] = 'application/json';
    axios.defaults.headers.common['Accept'] = 'application/json';

    interceptor.setup(axios);
  }

  async post<T>(url: string, body: any, token?: string): Promise<T> {
    const config = token ? { headers: { Authorization: token } } : {};
    const res = await firstValueFrom(this.http.post<T>(url, body, config));
    return res.data;
  }

  async get<T>(url: string, token?: string, params?: any): Promise<T> {
    const config = token ? { headers: { Authorization: token } } : {};
    const res = await firstValueFrom(this.http.get<T>(url, { ...config, params }));
    return res.data;
  }

  async put<T>(url: string, body: any, token?: string): Promise<T> {
    const config = token ? { headers: { Authorization: token } } : {};
    const res = await firstValueFrom(this.http.put<T>(url, body, config));
    return res.data;
  }

  async delete<T>(url: string, token?: string): Promise<T> {
    const config = token ? { headers: { Authorization: token } } : {};
    const res = await firstValueFrom(this.http.delete<T>(url, config));
    return res.data;
  }
}