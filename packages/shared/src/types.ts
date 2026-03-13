// 基金相关的类型定义
export interface FundHoldResponse {
  // 业务码：200 表示成功
  code: number;
  // 提示信息
  message: string;
  // 返回数据
  data: FundItem[];
}

export interface FundItem {
  // 持仓记录 ID
  id: number;
  // 基金 ID（内部标识）
  fund_id: number;
  // 持有份额
  hold_share: number;
  // 持仓成本（单位净值）
  hold_cost: number;
  // 当前持仓金额
  money: number;
  // 持仓收益（累计）
  hold_earn: number;
  // 创建时间
  created_at: string;
  // 更新时间
  updated_at: string;
  // 建仓日期（或首次持有日期）
  hold_day: string;
  // 全局排序权重（猜测用于稳定排序）
  all_sort?: number;
  // 排序权重（猜测用于当前列表排序）
  sort?: number;
  // 分红方式（0/1 等枚举，具体含义依赖后端）
  dividend_type?: number;
  // 累计买入金额（成本）
  cost_money?: number;
  // 账户排序权重（多账户场景）
  account_sort?: number;
  // 多账户持仓明细
  hold_account_data?: HoldAccountDataItem[];
  // 基金代码
  code: string;
  // 基金简称
  short_name: string;
  // 基金类别（数值枚举）
  category: number;
  // 市场类型：ch=国内，us=海外（可能存在其他值）
  market_type?: 'ch' | 'us' | string;
  // 关联板块信息
  sector_info?: SectorInfo;
  // 净值/估值相关信息
  nv_info: NvInfo;
  // 分红金额（本期/累计，依业务定义）
  fh_amount: number;
  // 最近净值（最后一个单位净值）
  last_net: number;
  // 净值对应日期
  net_day: string;
  // 是否有定投（-1/0/1 等）
  has_aip: number;
  // 模糊匹配标记（0/1）
  is_fuzzy: number;
  // 近一周收益
  week_income: number;
  // 近一月收益
  month_income: number;
  // 是否关注
  is_care: boolean;
  // 备注数量
  note_num: number;
  // 年度涨跌幅（或年增长率）
  year_increase_rate: number;
  // 近三年涨跌幅
  nearly_three_year_rate: number;
  // 图表/柱状数据（结构不定）
  bar_data?: unknown | null;
  // 其他模糊数据（字符串）
  fuzzy_data?: string;
}

export interface NvInfo {
  // 基金代码
  code: string;
  // 单位净值
  dwjz: string;
  // 日涨跌幅（%）
  rzzl: string;
  // 净值日期（上一交易日净值）
  jzrq: string;
  // 估算净值
  gsz?: string;
  // 估算涨跌幅（%）
  gszzl?: string;
  // 估值时间
  gztime?: string;
  // 实时估值净值（猜测）
  zsgz?: string;
  // 实时估值涨跌幅（%）（猜测）
  zsgzzl?: string;
  // 涨跌额
  zde?: string;
  // 最新净值日期
  zxjzrq?: string;
  // 区间估值日期（猜测）
  qjgzrq?: string;
  // 真实估值日期
  true_valuation_date?: string;
  // 估值净值对应日期
  zsgzrq?: string;
  // 时间戳/记录时间
  time?: string;
  // 关联板块指数值（猜测）
  vgsz?: string;
  // 关联板块涨跌幅（%）
  vgszzl?: string;
}

// 多账户持仓明细
export interface HoldAccountDataItem {
  // 账户 ID
  account_id: number;
  // 该账户持有份额
  hold_share: number;
  // 该账户持仓成本（单位净值）
  hold_cost: number;
  // 该账户持仓金额
  money: number;
}

// 关联板块信息
export interface SectorInfo {
  // 板块名称
  name: string;
  // 板块涨跌幅（%）
  ratio: number;
  // 板块 ID（可能为空）
  sector_id: number | null;
  // 指数代码/板块代码
  index_code: string;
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
