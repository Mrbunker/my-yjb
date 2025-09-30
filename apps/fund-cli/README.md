# 基金收益 CLI 工具

一个简洁优雅的命令行工具

## 安装

```bash
# 构建项目
bun build

# 链接到全局
bun link
```

## 使用方法

### 首次使用

首次使用时，工具会自动引导你配置账户信息：

```bash
fund
```

或者直接使用配置命令：

```bash
fund config
```

### 查看基金收益

```bash
# 查看基金收益列表
fund list

# 或者直接运行（默认命令）
fund
```

### 配置管理

```bash
# 交互式配置
fund config

# 使用参数配置
fund config --id YOUR_ACCOUNT_ID --token YOUR_TOKEN

# 显示当前配置
fund config --show

# 重置配置
fund config --reset

# 单独更新某个配置项
fund config --id NEW_ACCOUNT_ID
fund config --token NEW_TOKEN
```

## 功能特性

- ✅ **首次使用引导** - 自动检测并引导新用户配置
- ✅ **灵活配置** - 支持交互式和命令行参数配置
- ✅ **配置管理** - 查看、更新、重置配置
- ✅ **错误处理** - 友好的错误提示和解决方案
- ✅ **美观输出** - 彩色输出，清晰易读

## 配置项

| 配置项 | 描述 | 示例 |
|--------|------|------|
| `accountId` | 账户ID | `123456` |
| `token` | 授权令牌 | `abc123xyz` |

配置文件保存在：`~/.fund-cli-config.json`

## 故障排除

### 认证失败
```
❌ 认证失败，请检查账户ID和token是否正确
💡 使用 fund config --reset 重新配置
```

### 网络超时
```
❌ 请求超时，请检查网络连接
```

### 无基金数据
```
📭 暂无基金数据
💡 提示：请确认账户已购买基金
```

## 开发

```bash
# 开发模式
bun dev

# 构建
bun build

# 类型检查
bun type-check
```
