import { Router } from 'express';
import userRoutes from '../../userRoutes';
import rankingRoutes from '../../rankingRoutes';

/**
 * API v1 路由版本
 * 组织和管理所有v1版本的API路由
 */
const v1Router: Router = Router();

// 挂载各模块路由
v1Router.use('/users', userRoutes);
v1Router.use('/rankings', rankingRoutes);

/**
 * @swagger
 * /api/v1:
 *   get:
 *     tags: [System]
 *     summary: API v1 版本信息
 *     description: 获取 API v1 版本信息和可用端点
 *     security: []
 *     responses:
 *       200:
 *         description: API v1 信息
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     version:
 *                       type: string
 *                       example: "1.0.0"
 *                     endpoints:
 *                       type: object
 *                       properties:
 *                         users:
 *                           type: string
 *                           example: "/api/v1/users"
 *                         rankings:
 *                           type: string
 *                           example: "/api/v1/rankings"
 *                     documentation:
 *                       type: string
 *                       example: "/api/v1/docs"
 *             example:
 *               success: true
 *               message: "欢迎使用后端 API v1"
 *               version: "1.0.0"
 *               endpoints:
 *                 users: "/api/v1/users"
 *                 rankings: "/api/v1/rankings"
 *               documentation: "/api/v1/docs"
 *               timestamp: "2025-09-22T07:00:00.000Z"
 */
// API版本信息
v1Router.get('/', (req, res) => {
  res.json({
    success: true,
    message: '欢迎使用后端 API v1',
    version: '1.0.0',
    endpoints: {
      users: '/api/v1/users',
      rankings: '/api/v1/rankings',
    },
    documentation: '/api/v1/docs',
    timestamp: new Date().toISOString(),
  });
});

export default v1Router;
