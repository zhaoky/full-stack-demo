import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import type { RequestHandler } from 'express';
import { appConfig } from './app';
import type { Options } from 'swagger-jsdoc';

/**
 * Swagger API 文档配置
 * 2025年最新配置，简洁优化
 */
const swaggerOptions: Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Backend API Documentation',
      version: appConfig.version,
      description: '现代化的 TypeScript Node.js 后端 API，使用 Express、MySQL、MongoDB、Redis 构建',
      contact: {
        name: 'API Support',
        email: 'support@example.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: `http://localhost:${appConfig.port}${appConfig.api.prefix}`,
        description: '开发环境',
      },
      {
        url: `https://api.yourdomain.com${appConfig.api.prefix}`,
        description: '生产环境',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: '使用 JWT Bearer Token 进行身份验证',
        },
      },
      schemas: {
        // 通用响应格式
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: '请求是否成功',
            },
            message: {
              type: 'string',
              description: '响应消息',
            },
            data: {
              description: '响应数据',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: '响应时间戳',
            },
          },
          required: ['success', 'message', 'timestamp'],
        },
        // 分页响应格式
        PaginatedResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'Success',
            },
            data: {
              type: 'object',
              properties: {
                data: {
                  type: 'array',
                  items: {},
                },
                pagination: {
                  type: 'object',
                  properties: {
                    page: {
                      type: 'integer',
                      example: 1,
                    },
                    limit: {
                      type: 'integer',
                      example: 10,
                    },
                    total: {
                      type: 'integer',
                      example: 100,
                    },
                    totalPages: {
                      type: 'integer',
                      example: 10,
                    },
                    hasNext: {
                      type: 'boolean',
                      example: true,
                    },
                    hasPrev: {
                      type: 'boolean',
                      example: false,
                    },
                  },
                },
              },
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        // 错误响应格式
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Error message',
            },
            error: {
              type: 'string',
              description: '错误详情',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
            },
          },
          required: ['success', 'message', 'timestamp'],
        },
        // 验证错误响应
        ValidationErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Validation Error',
            },
            error: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string',
                    example: 'email',
                  },
                  message: {
                    type: 'string',
                    example: '请提供有效的邮箱地址',
                  },
                  value: {
                    description: '输入的值',
                  },
                },
              },
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        // 用户相关 Schema
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: '用户唯一标识符',
            },
            email: {
              type: 'string',
              format: 'email',
              description: '用户邮箱',
            },
            username: {
              type: 'string',
              description: '用户名',
              minLength: 3,
              maxLength: 30,
            },
            firstName: {
              type: 'string',
              description: '名字',
              maxLength: 50,
            },
            lastName: {
              type: 'string',
              description: '姓氏',
              maxLength: 50,
            },
            avatar: {
              type: 'string',
              format: 'uri',
              description: '头像URL',
            },
            isActive: {
              type: 'boolean',
              description: '用户是否激活',
            },
            lastLogin: {
              type: 'string',
              format: 'date-time',
              description: '最后登录时间',
            },
            role: {
              type: 'string',
              enum: ['admin', 'user', 'moderator'],
              description: '用户角色',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: '创建时间',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: '更新时间',
            },
          },
          required: ['id', 'email', 'username', 'isActive', 'role', 'createdAt', 'updatedAt'],
        },
        CreateUserRequest: {
          type: 'object',
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: '用户邮箱',
            },
            username: {
              type: 'string',
              description: '用户名',
              minLength: 3,
              maxLength: 30,
            },
            password: {
              type: 'string',
              description: '密码',
              minLength: 6,
            },
            firstName: {
              type: 'string',
              description: '名字',
              maxLength: 50,
            },
            lastName: {
              type: 'string',
              description: '姓氏',
              maxLength: 50,
            },
            role: {
              type: 'string',
              enum: ['admin', 'user', 'moderator'],
              description: '用户角色',
              default: 'user',
            },
          },
          required: ['email', 'username', 'password'],
        },
        UpdateUserRequest: {
          type: 'object',
          properties: {
            email: {
              type: 'string',
              format: 'email',
            },
            username: {
              type: 'string',
              minLength: 3,
              maxLength: 30,
            },
            firstName: {
              type: 'string',
              maxLength: 50,
            },
            lastName: {
              type: 'string',
              maxLength: 50,
            },
            avatar: {
              type: 'string',
              format: 'uri',
            },
            isActive: {
              type: 'boolean',
            },
            role: {
              type: 'string',
              enum: ['admin', 'user', 'moderator'],
            },
          },
        },
        LoginRequest: {
          type: 'object',
          properties: {
            username: {
              type: 'string',
              description: '用户名',
            },
            password: {
              type: 'string',
              description: '密码',
            },
          },
          required: ['username', 'password'],
        },
        AuthResponse: {
          type: 'object',
          properties: {
            accessToken: {
              type: 'string',
              description: '访问令牌',
            },
            refreshToken: {
              type: 'string',
              description: '刷新令牌',
            },
            user: {
              $ref: '#/components/schemas/User',
            },
            expiresIn: {
              type: 'string',
              description: '访问令牌过期时间',
              example: '15m',
            },
            refreshExpiresIn: {
              type: 'string',
              description: '刷新令牌过期时间',
              example: '7d',
            },
          },
          required: ['accessToken', 'refreshToken', 'user', 'expiresIn', 'refreshExpiresIn'],
        },
        // 排名相关 Schema
        Ranking: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: '排名ID',
            },
            name: {
              type: 'string',
              description: '姓名',
              minLength: 1,
              maxLength: 50,
            },
            score: {
              type: 'integer',
              description: '分数（0-1000）',
              minimum: 0,
              maximum: 1000,
            },
            rankPosition: {
              type: 'integer',
              description: '排名位置',
              minimum: 1,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: '创建时间',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: '更新时间',
            },
          },
          required: ['id', 'name', 'score', 'createdAt', 'updatedAt'],
        },
        CreateRankingRequest: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: '姓名',
              minLength: 1,
              maxLength: 50,
            },
            score: {
              type: 'integer',
              description: '分数（0-1000）',
              minimum: 0,
              maximum: 1000,
            },
          },
          required: ['name', 'score'],
        },
        UpdateRankingRequest: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 50,
            },
            score: {
              type: 'integer',
              minimum: 0,
              maximum: 1000,
            },
          },
          minProperties: 1,
        },
        RankingStats: {
          type: 'object',
          properties: {
            total: {
              type: 'integer',
              description: '总数量',
            },
            maxScore: {
              type: 'number',
              description: '最高分',
            },
            minScore: {
              type: 'number',
              description: '最低分',
            },
            avgScore: {
              type: 'number',
              description: '平均分',
            },
            scoreDistribution: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  grade: {
                    type: 'string',
                    enum: ['S', 'A', 'B', 'C', 'D', 'E'],
                  },
                  count: {
                    type: 'integer',
                  },
                },
              },
            },
          },
        },
        BatchDeleteRequest: {
          type: 'object',
          properties: {
            ids: {
              type: 'array',
              items: {
                type: 'integer',
              },
              minItems: 1,
              maxItems: 100,
              description: '要删除的ID列表',
            },
          },
          required: ['ids'],
        },
      },
      parameters: {
        PageParam: {
          in: 'query',
          name: 'page',
          schema: {
            type: 'integer',
            minimum: 1,
            default: 1,
          },
          description: '页码',
        },
        LimitParam: {
          in: 'query',
          name: 'limit',
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10,
          },
          description: '每页数量',
        },
        SortByParam: {
          in: 'query',
          name: 'sortBy',
          schema: {
            type: 'string',
          },
          description: '排序字段',
        },
        SortOrderParam: {
          in: 'query',
          name: 'sortOrder',
          schema: {
            type: 'string',
            enum: ['asc', 'desc'],
            default: 'desc',
          },
          description: '排序方向',
        },
        SearchParam: {
          in: 'query',
          name: 'search',
          schema: {
            type: 'string',
          },
          description: '搜索关键词',
        },
        UserIdParam: {
          in: 'path',
          name: 'id',
          required: true,
          schema: {
            type: 'string',
            format: 'uuid',
          },
          description: '用户ID',
        },
        RankingIdParam: {
          in: 'path',
          name: 'id',
          required: true,
          schema: {
            type: 'integer',
          },
          description: '排名ID',
        },
      },
      responses: {
        Success: {
          description: '成功',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiResponse',
              },
            },
          },
        },
        Created: {
          description: '创建成功',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiResponse',
              },
            },
          },
        },
        BadRequest: {
          description: '请求错误',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
            },
          },
        },
        Unauthorized: {
          description: '未授权',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                success: false,
                message: '需要访问令牌',
                timestamp: '2025-09-22T07:00:00.000Z',
              },
            },
          },
        },
        Forbidden: {
          description: '权限不足',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                success: false,
                message: '权限不足',
                timestamp: '2025-09-22T07:00:00.000Z',
              },
            },
          },
        },
        NotFound: {
          description: '资源未找到',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                success: false,
                message: 'Not Found',
                timestamp: '2025-09-22T07:00:00.000Z',
              },
            },
          },
        },
        Conflict: {
          description: '冲突',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                success: false,
                message: '资源已存在',
                timestamp: '2025-09-22T07:00:00.000Z',
              },
            },
          },
        },
        ValidationError: {
          description: '验证错误',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ValidationErrorResponse',
              },
            },
          },
        },
        ServerError: {
          description: '服务器内部错误',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                success: false,
                message: '服务器内部错误',
                timestamp: '2025-09-22T07:00:00.000Z',
              },
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
    tags: [
      {
        name: 'Authentication',
        description: '用户认证相关接口',
      },
      {
        name: 'Users',
        description: '用户管理相关接口',
      },
      {
        name: 'Rankings',
        description: '排名管理相关接口',
      },
      {
        name: 'System',
        description: '系统相关接口',
      },
    ],
  },
  apis: [
    './src/routes/**/*.ts', // 路由文件路径
    './src/config/swagger.ts', // 包含当前文件以获取 schema 定义
  ],
};

// 生成 Swagger 文档
export const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Swagger UI 配置
export const swaggerUiOptions = {
  customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info .title { color: #1976d2 }
  `,
  customSiteTitle: 'Backend API Documentation',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'list',
    filter: true,
    showExtensions: true,
    showCommonExtensions: true,
    tryItOutEnabled: true,
  },
};

// 导出 Swagger 服务和设置函数
export const swaggerServe: RequestHandler[] = swaggerUi.serve;
export const swaggerSetup: RequestHandler = swaggerUi.setup(swaggerSpec, swaggerUiOptions);
