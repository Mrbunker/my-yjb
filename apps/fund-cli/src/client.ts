import type {
  AccountCollectData,
  ApiConfig,
  FundHoldResponse,
  SimpleFundInfo,
} from '@my-yjb/shared';
import {
  API_CONFIG,
  API_ENDPOINTS,
  type ApiResponse,
  buildURL,
  createBaseHeaders,
  makeRequest,
} from '@my-yjb/shared';

export class CliFundClient {
  private baseURL: string;
  private timeout: number;
  private config: Required<ApiConfig>;

  constructor(config: ApiConfig) {
    this.config = {
      baseUrl: API_CONFIG.BASE_URL,
      ...config,
    };
    this.baseURL = this.config.baseUrl;
    this.timeout = API_CONFIG.TIMEOUT;
  }

  private async request<T>(
    method: string,
    endpoint: string,
    data?: any,
  ): Promise<ApiResponse<T>> {
    const url = buildURL(this.baseURL, endpoint);
    const timestamp = Math.floor(Date.now() / 1000);
    const headers = createBaseHeaders(this.config.token, timestamp, endpoint);

    const requestConfig = {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined,
    };

    return makeRequest(url, requestConfig, this.timeout);
  }

  async getAccountCollect() {
    const response = await this.request<AccountCollectData>(
      'GET',
      API_ENDPOINTS.ACCOUNT.COLLECT,
    );
    return response.data;
  }

  async getFundHold() {
    const response = await this.request<FundHoldResponse>(
      'GET',
      API_ENDPOINTS.FUND.HOLD,
    );
    return response.data;
  }

  async getSimpleFundInfo(): Promise<SimpleFundInfo[]> {
    const data = await this.getFundHold();

    if (!data || !Array.isArray(data)) {
      return [];
    }

    return data.map((item) => {
      // 计算该基金的今日收益（基于单位净值变化和持仓份额）
      const currentNav = parseFloat(item.nv_info?.gsz || '0');
      const yesterdayNav =
        parseFloat(item.nv_info?.gsz || '0') /
        (1 + parseFloat(item.nv_info?.gszzl || '0') / 100);
      const todayIncome = (currentNav - yesterdayNav) * item.hold_share;

      return {
        name: item.short_name || item.name || '未知基金',
        code: item.code,
        todayIncome: todayIncome,
      };
    });
  }
}

export const createCliFundClient = (config: ApiConfig) =>
  new CliFundClient(config);
