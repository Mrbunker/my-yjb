import type { ApiConfig, SimpleFundInfo, AccountCollectData } from '@my-yjb/shared';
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

  async getFundHold() {
    const response = await this.request('GET', API_ENDPOINTS.FUND.HOLD);
    return response.data;
  }

  async getAccountCollect(): Promise<AccountCollectData | null> {
    const response = await this.request<AccountCollectData>('GET', API_ENDPOINTS.ACCOUNT.COLLECT);
    return response.data || null;
  }

  async getSimpleFundInfo(): Promise<SimpleFundInfo[]> {
    const data = await this.getFundHold();
    if (!data || !Array.isArray(data)) {
      return [];
    }

    // 获取账户总收益数据
    const accountData = await this.getAccountCollect();
    const totalTodayIncome = accountData?.today_income || 0;

    // 计算总持仓金额，用于按比例分配今日收益
    const totalHoldValue = data.reduce((sum, item) => {
      return sum + (parseFloat(item.nv_info?.gsz || '0') * item.hold_share);
    }, 0);

    return data.map((item) => {
      const currentValue = parseFloat(item.nv_info?.gsz || '0') * item.hold_share;
      const holdCost = item.hold_cost * item.hold_share;
      
      // 计算该基金的今日收益占比（基于持仓市值）
      let todayIncome = 0;
      if (totalHoldValue > 0) {
        const weight = currentValue / totalHoldValue;
        todayIncome = totalTodayIncome * weight;
      }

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
