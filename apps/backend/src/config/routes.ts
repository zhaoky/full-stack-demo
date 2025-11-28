import type { Application } from 'express';
import v1Router from '@routes/versions/v1';
import { appConfig } from './app';
import { swaggerServe, swaggerSetup, swaggerSpec } from './swagger';

/**
 * 健康检查路由
 */
const setupHealthRoutes = (app: Application): void => {
  /**
   * @swagger
   * /health:
   *   get:
   *     tags: [System]
   *     summary: 健康检查
   *     description: 检查服务器运行状态
   *     security: []
   *     responses:
   *       200:
   *         description: 服务器运行正常
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiResponse'
   *                 - type: object
   *                   properties:
   *                     environment:
   *                       type: string
   *                       example: "development"
   *                     version:
   *                       type: string
   *                       example: "1.0.0"
   *             example:
   *               success: true
   *               message: "服务器运行正常"
   *               timestamp: "2025-09-22T07:00:00.000Z"
   *               environment: "development"
   *               version: "1.0.0"
   */
  // 健康检查
  app.get('/health', (req, res) => {
    res.status(200).json({
      success: true,
      message: '服务器运行正常',
      timestamp: new Date().toISOString(),
      environment: appConfig.environment,
      version: appConfig.version,
    });
  });

  // 处理 favicon.ico 请求
  app.get('/favicon.ico', (req, res) => {
    res.status(204).end();
  });

  /**
   * @swagger
   * /api:
   *   get:
   *     tags: [System]
   *     summary: API 根信息
   *     description: 获取 API 基本信息和版本
   *     security: []
   *     responses:
   *       200:
   *         description: API 信息
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiResponse'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       type: object
   *                       properties:
   *                         version:
   *                           type: string
   *                           example: "1.0.0"
   *                         documentation:
   *                           type: string
   *                           example: "/api/docs"
   *             example:
   *               success: true
   *               message: "欢迎使用后端 API"
   *               version: "1.0.0"
   *               documentation: "/api/docs"
   *               timestamp: "2025-09-22T07:00:00.000Z"
   */
  // API 根路径
  app.get(appConfig.api.prefix, (req, res) => {
    res.status(200).json({
      success: true,
      message: '欢迎使用后端 API',
      version: appConfig.version,
      documentation: appConfig.api.docsPath,
      timestamp: new Date().toISOString(),
    });
  });
};

/**
 * 配置所有路由
 */
export const setupRoutes = (app: Application): void => {
  // 健康检查和基础路由
  setupHealthRoutes(app);

  // Swagger API 文档
  if (appConfig.environment !== 'production') {
    // Swagger JSON 规格文档
    app.get(`${appConfig.api.prefix}/docs/swagger.json`, (req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(swaggerSpec);
    });

    // Swagger UI 文档界面
    app.use(`${appConfig.api.prefix}/docs`, swaggerServe, swaggerSetup);

    // 重定向 /api/docs 到完整路径
    app.get(appConfig.api.docsPath, (req, res) => {
      res.redirect(`${appConfig.api.prefix}/docs`);
    });
  }

  // API v1 路由（只保留版本化路由）
  app.use(`${appConfig.api.prefix}/v1`, v1Router);
};
