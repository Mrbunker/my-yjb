interface RequestConfig extends RequestInit {
  headers?: Record<string, string>;
  params?: Record<string, string | number>;
}

interface ApiResponse<T> {
  code: number;
  message: string;
  data?: T;
}

class RequestError extends Error {
  constructor(
    public status: number,
    public message: string,
    public data?: any,
  ) {
    super(message);
    this.name = 'RequestError';
  }
}

import { API_CONFIG } from './config';
import md5 from 'blueimp-md5';

class Request {
  private baseURL: string;
  private timeout: number;
  private defaultHeaders: Record<string, string>;

  constructor(timeout: number = API_CONFIG.TIMEOUT) {
    this.baseURL =
      process.env.NODE_ENV === 'development' ? '/api' : API_CONFIG.BASE_URL;
    this.timeout = timeout;
    this.defaultHeaders = { ...API_CONFIG.DEFAULT_HEADERS };
  }

  private buildURL(
    endpoint: string,
    params?: Record<string, string | number>,
  ): string {
    const baseUrl = this.baseURL.startsWith('/')
      ? `${window.location.origin}${this.baseURL}`
      : this.baseURL;

    const fullUrl = endpoint.startsWith('/')
      ? `${baseUrl}${endpoint}`
      : `${baseUrl}/${endpoint}`;

    // 添加查询参数
    if (params && Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        searchParams.append(key, String(value));
      });
      return `${fullUrl}?${searchParams.toString()}`;
    }

    return fullUrl;
  }

  private async timeoutPromise<T>(promise: Promise<T>, ms: number): Promise<T> {
    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('请求超时')), ms);
    });

    return Promise.race([promise, timeout]);
  }

  private async request<T>(
    method: string,
    endpoint: string,
    config: RequestConfig = {},
  ): Promise<ApiResponse<T>> {
    const { headers = {}, params, ...restConfig } = config;

    const url = this.buildURL(endpoint, params);

    // const timestamp = Math.floor(Date.now() / 1000);

    const timestamp = 1759137662;


    const token = localStorage.getItem('authorization') || '';
    const salt = 'YxmKSrQR4uoJ5lOoWIhcbd7SlUEh9OOc';
    const sign = md5(`${"/fund_hold"}${token}${timestamp}${salt}`);
    const requestConfig: RequestInit = {
      method,
      headers: {
        Authorization: token,
        'Request-Time': timestamp.toString(),
        'Request-Sign': sign,
        ...this.defaultHeaders,
        ...headers,
      },
      ...restConfig,
    };

    try {
      const response = await this.timeoutPromise(
        fetch(url, requestConfig),
        this.timeout,
      );

      if (!response.ok) {
        throw new RequestError(
          response.status,
          `HTTP错误: ${response.status} ${response.statusText}`,
          null,
        );
      }

      const data = await response.json();

      // 检查业务逻辑错误
      if (data.code !== 200 && data.code !== 0) {
        throw new RequestError(
          data.code,
          data.message || '业务处理失败',
          data.data,
        );
      }

      return data;
    } catch (error) {
      if (error instanceof RequestError) {
        throw error;
      }

      if (error instanceof Error) {
        if (error.message === '请求超时') {
          throw new RequestError(408, '请求超时，请检查网络连接');
        }
        throw new RequestError(500, `网络错误: ${error.message}`);
      }

      throw new RequestError(500, '未知错误');
    }
  }

  // GET 请求
  async get<T>(
    endpoint: string,
    config?: Omit<RequestConfig, 'method'>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>('GET', endpoint, config);
  }

  // POST 请求
  async post<T>(
    endpoint: string,
    data?: any,
    config?: Omit<RequestConfig, 'method' | 'body'>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>('POST', endpoint, {
      ...config,
      body: JSON.stringify(data),
    });
  }

  // PUT 请求
  async put<T>(
    endpoint: string,
    data?: any,
    config?: Omit<RequestConfig, 'method' | 'body'>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', endpoint, {
      ...config,
      body: JSON.stringify(data),
    });
  }

  // DELETE 请求
  async delete<T>(
    endpoint: string,
    config?: Omit<RequestConfig, 'method'>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', endpoint, config);
  }

  // PATCH 请求
  async patch<T>(
    endpoint: string,
    data?: any,
    config?: Omit<RequestConfig, 'method' | 'body'>,
  ): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', endpoint, {
      ...config,
      body: JSON.stringify(data),
    });
  }
}

// 创建默认实例
const request = new Request(10000);

// 导出单例和类
export { Request, RequestError };
export default request;
