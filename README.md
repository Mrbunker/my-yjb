# 基金收益查看应用

基于React和TypeScript开发的基金收益查看工具，支持实时查看基金持仓和收益信息。

## 功能特性

- 📊 实时基金收益查看
- 🔍 支持自定义账户ID和授权token
- 💰 显示基金名称、今日收益、累计收益等信息
- 📱 响应式设计，支持移动端
- ⚡ 高性能API封装

## 技术栈

- **前端**: React 19 + TypeScript
- **构建工具**: Rsbuild
- **样式**: CSS3 + 响应式设计
- **HTTP客户端**: 自定义封装fetch API
- **包管理**: Bun

## 项目结构

```
src/
├── api/                    # API封装模块
│   ├── request.ts         # 通用HTTP请求封装
│   ├── fund.ts            # 基金相关API
│   ├── config.ts          # API配置常量
│   ├── examples.ts        # 使用示例
│   ├── index.ts           # API导出索引
│   └── README.md          # API使用文档
├── components/            # React组件
│   └── FundIncomeViewer.tsx  # 基金收益查看器组件
├── App.tsx               # 主应用组件
├── App.css              # 全局样式
└── index.tsx            # 应用入口
```

## 快速开始

### 1. 安装依赖
```bash
bun install
```

### 2. 启动开发服务器
```bash
bun run dev
```

### 3. 打开浏览器访问
访问 http://localhost:3000

## 使用方法

1. 在输入框中输入Authorization token
2. 输入账户ID
3. 点击"获取基金数据"按钮
4. 查看基金持仓和收益信息

## API封装说明

项目提供了一个完整的API封装解决方案：

### 基础请求封装 (`src/api/request.ts`)
- ✅ 自动超时处理
- ✅ 统一错误处理
- ✅ 自动JSON序列化
- ✅ TypeScript类型支持
- ✅ 可配置的重试机制

### 使用示例

```typescript
import { request, fetchFundHold } from './api';

// 获取基金数据
const response = await fetchFundHold({
  account_id: '123456',
  Authorization: 'your-token'
});

// 通用请求
const data = await request.get('/other-endpoint');
```

## 开发说明

- 所有API调用都经过统一封装
- 响应式布局适配各种屏幕尺寸
- 完整的TypeScript类型定义
- 错误处理和用户友好的提示信息

## 部署

```bash
bun run build
```

构建后的文件将位于 `dist/` 目录。
