# API 封装说明

## 目录结构
```
src/api/
├── request.ts    # 通用HTTP请求封装
├── fund.ts       # 基金相关API
├── index.ts      # API导出索引
└── README.md     # 使用说明文档
```

## 使用方式

### 1. 基础请求封装 (request.ts)

提供了完整的HTTP请求封装，包含以下特性：
- 自动超时处理（默认10秒）
- 统一的错误处理
- 自动JSON序列化/反序列化
- 请求拦截器支持
- 响应拦截器支持
- 开发环境代理配置

#### 基本用法

```typescript
import request from './request';

// GET请求
const response = await request.get('/api/users', {
  params: { page: 1, limit: 10 }
});

// POST请求
const response = await request.post('/api/users', {
  name: '张三',
  email: 'zhangsan@example.com'
});

// 带自定义header的请求
const response = await request.get('/api/protected', {
  headers: { 'Authorization': 'Bearer token123' }
});
```

#### 开发环境代理配置

项目已配置本地代理，避免跨域问题：

**开发环境** (`http://localhost:3000`):
- 所有 `/api/*` 请求自动代理到 `http://browser-plug-api.yangjibao.com`
- 无需担心跨域问题

```

#### 错误处理

```typescript
import { RequestError } from './request';

try {
  const response = await request.get('/api/data');
} catch (error) {
  if (error instanceof RequestError) {
    console.log('错误码:', error.status);
    console.log('错误信息:', error.message);
    console.log('错误数据:', error.data);
  }
}
```

### 2. 基金API (fund.ts)

提供了基金相关的API调用方法：

#### 获取基金持仓信息

```typescript
import { fetchFundHold } from './api/fund';

const params = {
  account_id: '123456',
  Authorization: 'your-auth-token'
};

const response = await fetchFundHold(params);
console.log('基金数据:', response.data);
```

### 3. 统一导出 (index.ts)

可以通过统一入口导入所有API：

```typescript
// 导入所有API
import { fetchFundHold, request } from './api';

// 使用基金API
const fundData = await fetchFundHold(params);

// 使用通用请求
const response = await request.get('/other-api');
```

## 类型定义

### FundItem
```typescript
interface FundItem {
  fund_code: string;      // 基金代码
  fund_name: string;      // 基金名称
  today_income: number;   // 今日收益
  total_income: number;   // 累计收益
  total_assets: number;   // 总资产
  nav: number;           // 净值
  hold_amount: number;   // 持有金额
  hold_share: number;    // 持有份额
}
```

### ApiResponse
```typescript
interface ApiResponse<T = any> {
  code: number;    // 响应码
  message: string; // 响应消息
  data?: T;        // 响应数据
}
```

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 200    | 成功 |
| 400    | 请求参数错误 |
| 401    | 未授权 |
| 403    | 权限不足 |
| 404    | 资源不存在 |
| 408    | 请求超时 |
| 500    | 服务器错误 |
| 503    | 服务不可用 |
