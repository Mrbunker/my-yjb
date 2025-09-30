# My-YJB Monorepo

基于 bun workspaces 的 TypeScript monorepo 项目。

## 技术架构

### 包管理
- **包管理器**: bun workspaces
- **工作区**: `apps/` 和 `packages/` 目录下的所有包

### 技术栈
- **语言**: TypeScript 5.9+
- **模块系统**: ESNext / ES2022
- **构建工具**: 
  - Rsbuild (Web 应用)
  - TypeScript Compiler (CLI 应用)
- **包格式**: ES Modules (.mjs)

### 项目结构

```
my-yjb-monorepo/
├── apps/               # 应用包
│   ├── react-web/     # Web 应用
│   └── fund-cli/      # CLI 应用
├── packages/          # 共享包
│   └── shared/        # 公共逻辑
├── package.json       # 根工作区配置
└── tsconfig.json      # 共享 TypeScript 配置
```

## 开发环境

### 依赖管理
```bash
# 安装所有依赖
  bun install

```

### 构建配置
- **共享包**: 使用 TypeScript 直接编译
- **Web 应用**: 使用 Rsbuild 构建
- **CLI 应用**: 使用 TypeScript 编译到 `dist/` 目录

### TypeScript 配置
- **目标**: ES2022
- **模块**: ESNext
- **模块解析**: Node16
- **严格模式**: 启用

### 工作区命令

## 包规范

### 共享包 (`@my-yjb/shared`)
- **入口**: `src/index.ts`
- **输出**: `dist/index.js` + 类型声明
- **依赖**: 基础工具库

### 应用包
- **Web 应用**: React + TypeScript
- **CLI 应用**: Node.js + TypeScript

## 构建输出

所有构建产物位于各包的 `dist/` 目录：
- `packages/shared/dist/` - 共享库
- `apps/react-web/dist/` - Web 构建产物
- `apps/fund-cli/dist/` - CLI 可执行文件

