import { API_ENDPOINTS } from './config';
import request from './request';

interface FundHoldParams {
  account_id: string;
}

interface FundHoldResponse {
  code: number;
  message: string;
  data: FundItem[];
}

interface FundItem {
  id: number;
  account_id: number;
  fund_id: number;
  hold_share: number;
  hold_cost: number;
  money: number;
  hold_earn: number;
  created_at: string;
  updated_at: string;
  hold_day: string;
  code: string;
  short_name: string;
  category: number;
  nv_info: NvInfo;
  fh_amount: number;
  last_net: number;
  net_day: string;
  has_aip: number;
  is_fuzzy: number;
  week_income: number;
  month_income: number;
  is_care: boolean;
  note_num: number;
  year_increase_rate: number;
  nearly_three_year_rate: number;
}

interface NvInfo {
  code: string;
  dwjz: string;
  rzzl: string;
  jzrq: string;
  gsz?: string;
  gszzl?: string;
  gztime?: string;
  zsgz?: string;
  zsgzzl?: string;
  zde?: string;
  zxjzrq?: string;
  qjgzrq?: string;
  true_valuation_date?: string;
  zsgzrq?: string;
  time?: string;
}

interface AccountCollectResponse {
  code: number;
  message: string;
  data: AccountCollectData;
}

interface AccountCollectData {
  total_assets: number;
  total_earn: number;
  total_hold: number;
  accounts: AccountInfo[];
}

interface AccountInfo {
  account_id: string;
  account_name: string;
  assets: number;
  earn: number;
  hold_count: number;
}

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
  FundHoldParams, 
  FundHoldResponse, 
  FundItem,
  AccountCollectResponse,
  AccountCollectData,
  AccountInfo
};
