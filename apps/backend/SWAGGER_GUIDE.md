# 🚀 Swagger API 文档使用指南

## 📖 概述

后端 API 已成功集成 Swagger 3.0.3 文档系统，提供现代化、交互式的 API 文档和测试界面。

## 🔗 访问地址

### 开发环境

- **Swagger UI 界面**: http://localhost:3000/api/docs
- **Swagger JSON 规格**: http://localhost:3000/api/docs/swagger.json
- **API 根信息**: http://localhost:3000/api
- **健康检查**: http://localhost:3000/health

### 生产环境配置

- Swagger 仅在非生产环境可用
- 生产环境会自动禁用文档功能以提高安全性

## 📚 功能特性

### ✨ 2025 年最新特性

- **OpenAPI 3.0.3** 标准规范
- **TypeScript 类型安全** 的 Schema 定义
- **完整的请求/响应示例**
- **交互式测试界面**
- **JWT Bearer Token 认证支持**
- **简洁优化的 UI 界面**

### 🎯 API 分组

- **Authentication** - 用户认证相关接口
- **Users** - 用户管理相关接口
- **Rankings** - 排名管理相关接口
- **System** - 系统相关接口

### 🔐 认证方式

- 支持 JWT Bearer Token 认证
- 在 Swagger UI 中点击 "Authorize" 按钮
- 输入格式：`Bearer your_jwt_token_here`

## 🛠️ 主要接口示例

### 认证接口

```bash
# 用户登录
POST /api/v1/users/login
{
  "username": "admin",
  "password": "Admin123!"
}

# 用户注册
POST /api/v1/users/register
{
  "email": "user@example.com",
  "username": "newuser",
  "password": "Password123!",
  "firstName": "张",
  "lastName": "三"
}
```

### 排名接口

```bash
# 获取排名列表
GET /api/v1/rankings?page=1&limit=10&sortBy=rankPosition&sortOrder=asc

# 创建排名记录（需要认证）
POST /api/v1/rankings
{
  "name": "李四",
  "score": 850
}
```

### 用户管理接口

```bash
# 获取当前用户信息（需要认证）
GET /api/v1/users/me

# 获取用户列表（需要管理员权限）
GET /api/v1/users?page=1&limit=10&search=admin
```

## 🏗️ 技术架构

### Schema 组件

- **ApiResponse** - 标准 API 响应格式
- **PaginatedResponse** - 分页响应格式
- **ErrorResponse** - 错误响应格式
- **ValidationErrorResponse** - 验证错误响应格式

### 通用参数

- **PageParam** - 页码参数
- **LimitParam** - 每页数量参数
- **SortByParam** - 排序字段参数
- **SortOrderParam** - 排序方向参数

### 响应状态码

- **200** - 成功
- **201** - 创建成功
- **400** - 请求错误
- **401** - 未授权
- **403** - 权限不足
- **404** - 资源未找到
- **409** - 冲突
- **422** - 验证错误
- **429** - 请求过于频繁
- **500** - 服务器内部错误

## 🔧 使用说明

### 1. 启动服务器

```bash
cd apps/backend
npm run dev
```

### 2. 访问文档

在浏览器中打开：http://localhost:3000/api/docs

### 3. 测试接口

1. 点击任意接口展开详情
2. 点击 "Try it out" 按钮
3. 填写必需的参数
4. 点击 "Execute" 执行请求
5. 查看响应结果

### 4. 认证测试

1. 首先调用登录接口获取 JWT token
2. 点击页面右上角的 "Authorize" 按钮
3. 输入 `Bearer your_jwt_token_here`
4. 点击 "Authorize" 确认
5. 现在可以测试需要认证的接口

## 🎨 UI 自定义

### 自定义样式

- 隐藏顶部导航栏
- 自定义主题色彩
- 优化移动端显示

### 配置选项

- **persistAuthorization** - 保持认证状态
- **displayRequestDuration** - 显示请求耗时
- **docExpansion** - 文档展开方式
- **filter** - 启用搜索过滤
- **tryItOutEnabled** - 启用交互测试

## 📋 开发指南

### 添加新接口文档

在路由文件中添加 JSDoc 注释：

```typescript
/**
 * @swagger
 * /api/v1/your-endpoint:
 *   post:
 *     tags: [YourTag]
 *     summary: 接口摘要
 *     description: 接口详细描述
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/YourSchema'
 *     responses:
 *       200:
 *         $ref: '#/components/responses/Success'
 */
```

### 添加新 Schema

在 `src/config/swagger.ts` 的 `components.schemas` 中添加：

```typescript
YourSchema: {
  type: 'object',
  properties: {
    field1: {
      type: 'string',
      description: '字段描述',
    },
    // 更多字段...
  },
  required: ['field1'],
}
```

## 🚀 最佳实践

1. **完整的示例数据** - 为每个接口提供真实的请求/响应示例
2. **详细的描述** - 用中文清晰描述每个接口的功能和用途
3. **正确的状态码** - 使用标准 HTTP 状态码
4. **统一的错误格式** - 使用预定义的错误响应格式
5. **分组管理** - 按功能模块对接口进行分组
6. **版本控制** - 支持 API 版本化管理

## 🔍 故障排除

### 常见问题

1. **文档无法加载** - 检查服务器是否正常启动
2. **接口测试失败** - 确认请求参数格式正确
3. **认证失败** - 检查 JWT token 格式和有效性
4. **CORS 错误** - 确认 CORS 配置正确

### 调试技巧

- 查看浏览器控制台错误信息
- 检查网络请求详情
- 验证 Swagger JSON 格式正确性
- 确认服务器日志输出

---

🎉 **恭喜！** 您现在拥有了一个功能完整、界面美观的 API 文档系统！
