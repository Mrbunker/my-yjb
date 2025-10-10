// 基金相关的类型定义
export interface FundHoldResponse {
  code: number;
  message: string;
  data: FundItem[];
}

export interface FundItem {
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

export interface NvInfo {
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

export interface AccountCollectResponse {
  code: number;
  message: string;
  data: AccountCollectData;
}

export interface AccountCollectData {
  today_income: number;
  account_data: AccountInfo[];
}

export interface AccountInfo {
  account_id: string;
  account_name: string;
  assets: number;
  earn: number;
  hold_count: number;
}

// CLI 专用的简化类型
export interface SimpleFundInfo {
  name: string;
  todayIncome: number;
  code: string;
}

// 配置类型
export interface ApiConfig {
  token: string;
  baseUrl?: string;
}

export interface ConfigFile {
  token?: string;
  colorMode?: 'redUp' | 'greenUp'; // redUp: 红涨绿跌, greenUp: 绿涨红跌
}
