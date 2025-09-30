import type { AccountCollectResponse, FundHoldResponse } from '@my-yjb/shared';
import { API_ENDPOINTS } from '@my-yjb/shared';
import request from './client.js';

export const fetchFundHold = async () => {
  try {
    const response = await request.get<FundHoldResponse['data']>(
      API_ENDPOINTS.FUND.HOLD,
      {},
    );

    return response;
  } catch (error) {
    console.error('Failed to fetch fund hold data:', error);
    throw error;
  }
};

// 多账户信息接口
export const fetchAccountCollect = async () => {
  try {
    const response = await request.get<AccountCollectResponse['data']>(
      API_ENDPOINTS.ACCOUNT.COLLECT,
      {},
    );

    return response;
  } catch (error) {
    console.error('Failed to fetch account collect data:', error);
    throw error;
  }
};

// 导出类型定义供其他模块使用
export type {
  AccountCollectResponse,
  FundHoldResponse,
} from '@my-yjb/shared';
