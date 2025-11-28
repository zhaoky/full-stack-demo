# 📋 日志系统使用指南

本项目使用 Winston 作为日志系统，支持多种日志级别和输出方式。

## 🔧 配置说明

### 环境变量

- `NODE_ENV`: 运行环境 (`development` | `production` | `test`)
- `LOG_LEVEL`: 日志级别 (`error` | `warn` | `info` | `http` | `debug`)

### 日志级别优先级

```
error: 0    (最高优先级，总是显示)
warn: 1
info: 2
http: 3
debug: 4    (最低优先级，只在开发环境显示)
```

## 🚀 使用方法

### 1. 启动应用

```bash
# 开发模式 - 显示所有日志
npm run dev

# 开发模式 - 仅显示 info 及以上级别
npm run dev:info

# 生产模式 - 仅显示 warn 及以上级别
npm start
```

### 2. 在代码中使用

```typescript
import { logger } from '@utils/logger';

// 不同级别的日志
logger.error('错误信息');
logger.warn('警告信息');
logger.info('一般信息');
logger.debug('调试信息');

// 带上下文的日志
logger.info('用户登录', {
  userId: '12345',
  email: 'user@example.com',
});
```

### 3. 测试日志系统

```typescript
import { testLogger } from '@utils/logger';

// 运行所有级别的测试日志
testLogger();
```

## 📁 日志输出

### 开发环境

- **输出位置**: 控制台
- **格式**: 彩色格式，易于阅读
- **级别**: debug 及以上（显示所有日志）

### 生产环境

- **输出位置**: 控制台 + 文件
- **文件位置**:
  - `logs/error.log` - 错误日志
  - `logs/combined.log` - 所有日志
- **格式**: JSON 格式，便于分析
- **级别**: warn 及以上（过滤调试信息）

## 🔍 故障排除

### 问题 1: 看不到日志输出

**原因**: 环境变量未设置或日志级别过高

**解决方案**:

```bash
# 确保设置了正确的环境变量
NODE_ENV=development LOG_LEVEL=debug npm run dev
```

### 问题 2: 只看到部分日志

**原因**: 日志级别设置过高

**解决方案**:

```bash
# 设置更低的日志级别
LOG_LEVEL=debug npm run dev
```

### 问题 3: 生产环境日志文件未生成

**原因**:

1. `logs` 目录不存在
2. 权限问题

**解决方案**:

```bash
# 创建日志目录
mkdir -p logs
chmod 755 logs

# 或在应用启动前自动创建
NODE_ENV=production npm start
```

## 🛠️ 自定义配置

可以通过修改 `src/utils/logger.ts` 来自定义：

1. **日志格式**
2. **输出位置**
3. **日志轮转**
4. **远程日志服务集成**

## 📊 最佳实践

1. **开发环境**: 使用 `debug` 级别，查看所有日志
2. **测试环境**: 使用 `info` 级别，减少噪音
3. **生产环境**: 使用 `warn` 级别，只记录重要信息
4. **错误处理**: 始终使用 `logger.error()` 记录错误
5. **性能监控**: 使用 `logger.debug()` 记录性能信息
6. **用户操作**: 使用 `logger.info()` 记录关键用户操作
