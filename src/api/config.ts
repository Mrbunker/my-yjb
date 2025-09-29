// API配置常量
export const API_CONFIG = {
  // 基础URL
  BASE_URL: "http://browser-plug-api.yangjibao.com",

  // 请求超时时间（毫秒）
  TIMEOUT: 10000,

  // 重试配置
  RETRY: {
    count: 3,
    delay: 1000,
  },

  // 默认请求头
  DEFAULT_HEADERS: {
    "Content-Type": "application/json",
    Accept: "application/json, text/plain, */*",
    "Accept-Encoding": "gzip, deflate",
    "Accept-Language": "zh-CN,zh;q=0.9",
    "User-Agent":
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
  },
} as const;

// API端点配置
export const API_ENDPOINTS = {
  // 基金相关
  FUND: {
    HOLD: "/fund_hold",
    DETAIL: "/fund_detail",
    HISTORY: "/fund_history",
  },

  // 账户相关
  ACCOUNT: {
    INFO: "/account_info",
    BALANCE: "/account_balance",
    COLLECT: "/account_collect",
  },
} as const;
