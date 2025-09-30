import {
  API_CONFIG,
  type ApiResponse,
  buildURL,
  createBaseHeaders,
  makeRequest,
  RequestError,
} from '@my-yjb/shared';

class WebRequest {
  private baseURL: string;
  private timeout: number;

  constructor() {
    this.baseURL =
      process.env.NODE_ENV === 'development' ? '/api' : API_CONFIG.BASE_URL;
    this.timeout = API_CONFIG.TIMEOUT;
  }

  async request<T>(
    method: string,
    endpoint: string,
    data?: any,
  ): Promise<ApiResponse<T>> {
    const url = buildURL(this.baseURL, endpoint);
    const timestamp = Math.floor(Date.now() / 1000);
    const token = localStorage.getItem('authorization') || '';

    const headers = {
      'Content-Type': 'application/json',
      ...createBaseHeaders(token, timestamp, endpoint),
    };

    const config = {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined,
    };

    return makeRequest<ApiResponse<T>>(url, config, this.timeout);
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>('GET', endpoint);
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>('POST', endpoint, data);
  }
}

// 创建默认实例
const request = new WebRequest();

export { RequestError };
export default request;
