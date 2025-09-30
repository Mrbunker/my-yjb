import md5 from 'blueimp-md5';

export interface RequestConfig {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data?: T;
}

export class RequestError extends Error {
  constructor(
    public status: number,
    public message: string,
    public data?: any,
  ) {
    super(message);
    this.name = 'RequestError';
  }
}

/**
 * 生成请求签名
 */
export function generateSign(
  endpoint: string,
  token: string,
  timestamp: number,
): string {
  const salt = 'YxmKSrQR4uoJ5lOoWIhcbd7SlUEh9OOc';
  return md5(`${endpoint}${token}${timestamp}${salt}`);
}

/**
 * 构建完整的 URL
 */
export function buildURL(
  baseURL: string,
  endpoint: string,
  params?: Record<string, string | number>,
): string {
  const fullUrl = endpoint.startsWith('/')
    ? `${baseURL}${endpoint}`
    : `${baseURL}/${endpoint}`;

  if (params && Object.keys(params).length > 0) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      searchParams.append(key, String(value));
    });
    return `${fullUrl}?${searchParams.toString()}`;
  }

  return fullUrl;
}

/**
 * 检查响应是否为业务错误
 */
export function isBusinessError(response: any): boolean {
  return (
    response &&
    typeof response === 'object' &&
    'code' in response &&
    response.code !== 200 &&
    response.code !== 0
  );
}

/**
 * 创建基础请求头
 */
export function createBaseHeaders(
  token: string,
  timestamp: number,
  endpoint: string,
): Record<string, string> {
  const sign = generateSign(endpoint, token, timestamp);

  return {
    Authorization: token,
    'Request-Time': timestamp.toString(),
    'Request-Sign': sign,
    'Content-Type': 'application/json',
    Accept: 'application/json, text/plain, */*',
  };
}

/**
 * 通用请求工具函数
 */
export async function makeRequest<T>(
  url: string,
  config: RequestConfig,
  timeout = 10000,
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...config,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new RequestError(
        response.status,
        `HTTP错误: ${response.status} ${response.statusText}`,
        null,
      );
    }

    const result = await response.json();

    if (isBusinessError(result)) {
      const apiResult = result as any;
      throw new RequestError(
        apiResult.code,
        apiResult.message || '业务处理失败',
        apiResult.data,
      );
    }

    return result as T;
  } catch (error) {
    if (error instanceof RequestError) {
      throw error;
    }

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new RequestError(408, '请求超时，请检查网络连接');
      }
      throw new RequestError(500, `网络错误: ${error.message}`);
    }

    throw new RequestError(500, '未知错误');
  }
}
