import type { Request, Response, NextFunction } from 'express';
import { authenticate, authorize } from '@middleware/auth';
import { rateLimiters } from '@middleware/rateLimiter';
import { validateBody, validateParams, validateQuery } from '@middleware/validation';
import { userValidationSchemas, rankingValidationSchemas, paginationSchema, uuidSchema, numberIdSchema, batchDeleteSchema } from '@utils/validation';
import { ApiResponseUtil } from '@utils/apiResponse';
import { logger } from '@utils/logger';
import type { UserRole } from '../types';
import Joi from 'joi';

/**
 * 异步路由处理器包装器
 * 自动捕获异步操作中的错误并传递给错误处理中间件
 */
export const withAsyncHandler = (fn: Function) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      logger.error('路由处理器错误:', error);
      next(error);
    }
  };
};

/**
 * 标准化响应处理器
 * 统一处理成功响应的格式
 */
export const withStandardResponse = (fn: Function) => {
  return withAsyncHandler(async (req: Request, res: Response) => {
    const result = await fn(req, res);
    if (result && !res.headersSent) {
      const { message = '操作成功', data, status = 200 } = result;
      if (status >= 500) {
        ApiResponseUtil.serverError(res, message);
      } else if (status >= 400) {
        ApiResponseUtil.badRequest(res, message);
      } else {
        ApiResponseUtil.ok(res, data, message);
      }
    }
  });
};

/**
 * 性能监控处理器
 * 记录请求处理时间
 */
export const withPerformanceMonitoring = (fn: Function) => {
  return withAsyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();

    await fn(req, res, next);

    const duration = Date.now() - startTime;
    logger.debug(`${req.method} ${req.path} - ${duration}ms`);

    // 设置响应头
    res.set('X-Response-Time', `${duration}ms`);
  });
};

/**
 * 请求日志处理器
 * 记录请求详细信息
 */
export const withRequestLogging = (fn: Function) => {
  return withAsyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    logger.info(`${req.method} ${req.path}`, {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      user: (req as any).user?.id || 'anonymous',
    });

    await fn(req, res, next);
  });
};

/**
 * 组合多个处理器
 */
export const combineHandlers = (...handlers: Function[]) => {
  return (fn: Function) => {
    return handlers.reduce((wrapped, handler) => handler(wrapped), fn);
  };
};

/**
 * 预定义的路由中间件组合
 * 提供不同权限级别和功能需求的中间件组合
 */
export const routeGroups = {
  /**
   * 公开路由组 - 无需认证
   */
  public: [],

  /**
   * 需要认证的路由组
   */
  authenticated: [authenticate],

  /**
   * 管理员路由组
   */
  admin: [authenticate, authorize('admin' as UserRole)],

  /**
   * 版主路由组（管理员或版主权限）
   */
  moderator: [authenticate, authorize('admin' as UserRole, 'moderator' as UserRole)],

  /**
   * 带限流的创建操作（版主权限 + 创建限流）
   */
  createWithAuth: [authenticate, authorize('admin' as UserRole, 'moderator' as UserRole), rateLimiters.create],

  /**
   * 带限流的敏感操作（管理员权限 + 严格限流）
   */
  sensitiveOperation: [authenticate, authorize('admin' as UserRole), rateLimiters.strict],

  /**
   * 认证相关操作（公开 + 认证限流）
   */
  authOperation: [rateLimiters.auth],

  /**
   * 一般操作（认证 + 一般限流）
   */
  generalOperation: [authenticate, rateLimiters.general],
};

/**
 * 路由组合工厂函数
 * 用于动态组合中间件
 */
export const createRouteGroup = (...middlewares: any[]) => {
  return middlewares.flat();
};

/**
 * 验证器集中管理
 * 将所有验证逻辑按模块组织，便于复用和维护
 */
export const validators = {
  /**
   * 用户相关验证器
   */
  user: {
    create: validateBody(userValidationSchemas.createUser),
    update: validateBody(userValidationSchemas.updateUser),
    login: validateBody(userValidationSchemas.login),
    params: validateParams(Joi.object({ id: uuidSchema })),
    refreshToken: validateBody(
      Joi.object({
        refreshToken: Joi.string().required().messages({
          'any.required': '刷新令牌是必需的',
          'string.empty': '刷新令牌不能为空',
        }),
      })
    ),
    changePassword: validateBody(
      Joi.object({
        currentPassword: Joi.string().required(),
        newPassword: Joi.string()
          .min(6)
          .max(100)
          .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
          .required()
          .messages({
            'string.min': '新密码至少需要6个字符',
            'string.max': '新密码不能超过100个字符',
            'string.pattern.base': '新密码必须包含至少一个小写字母、一个大写字母和一个数字',
            'any.required': '新密码是必需的',
          }),
      })
    ),
  },

  /**
   * 排名相关验证器
   */
  ranking: {
    create: validateBody(rankingValidationSchemas.createRanking),
    update: validateBody(rankingValidationSchemas.updateRanking),
    query: validateQuery(rankingValidationSchemas.rankingQuery),
    params: validateParams(Joi.object({ id: numberIdSchema })),
    batchDelete: validateBody(batchDeleteSchema),
    topQuery: validateQuery(
      Joi.object({
        limit: Joi.number().integer().min(1).max(100).default(10).messages({
          'number.base': '限制数必须是数字',
          'number.integer': '限制数必须是整数',
          'number.min': '限制数至少为1',
          'number.max': '限制数最多为100',
        }),
      })
    ),
    searchQuery: validateQuery(
      Joi.object({
        name: Joi.string().min(1).max(50).required().messages({
          'string.min': '搜索姓名至少需要1个字符',
          'string.max': '搜索姓名不能超过50个字符',
          'any.required': '请提供要搜索的姓名',
        }),
      })
    ),
  },

  /**
   * 通用验证器
   */
  common: {
    pagination: validateQuery(paginationSchema),
    uuidParams: validateParams(Joi.object({ id: uuidSchema })),
    numberParams: validateParams(Joi.object({ id: numberIdSchema })),
  },
};

/**
 * 验证器组合工厂函数
 * 用于组合多个验证器
 */
export const combineValidators = (...validators: any[]) => {
  return validators.flat();
};
