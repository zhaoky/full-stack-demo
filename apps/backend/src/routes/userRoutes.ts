import { Router } from 'express';
import { UserController } from '@controllers/userController';
import { routeGroups, validators, withAsyncHandler } from './middleware';

const router: Router = Router();

/**
 * 公开路由组
 * 无需认证的路由
 */
const publicRoutes = Router();

/**
 * @swagger
 * /api/v1/users/register:
 *   post:
 *     tags: [Authentication]
 *     summary: 用户注册
 *     description: 创建新用户账户
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserRequest'
 *           example:
 *             email: "user@example.com"
 *             username: "newuser"
 *             password: "Password123!"
 *             firstName: "张"
 *             lastName: "三"
 *     responses:
 *       201:
 *         $ref: '#/components/responses/Created'
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/User'
 *             example:
 *               success: true
 *               message: "用户注册成功"
 *               data:
 *                 id: "123e4567-e89b-12d3-a456-426614174000"
 *                 email: "user@example.com"
 *                 username: "newuser"
 *                 firstName: "张"
 *                 lastName: "三"
 *                 isActive: true
 *                 role: "user"
 *                 createdAt: "2025-09-22T07:00:00.000Z"
 *                 updatedAt: "2025-09-22T07:00:00.000Z"
 *               timestamp: "2025-09-22T07:00:00.000Z"
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         description: 请求过于频繁
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "认证尝试次数过多，请15分钟后再试"
 *               timestamp: "2025-09-22T07:00:00.000Z"
 */
// 用户注册
publicRoutes.post('/register', ...routeGroups.authOperation, validators.user.create, withAsyncHandler(UserController.register));

/**
 * @swagger
 * /api/v1/users/login:
 *   post:
 *     tags: [Authentication]
 *     summary: 用户登录
 *     description: 用户身份认证
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           example:
 *             username: "admin"
 *             password: "Admin123!"
 *     responses:
 *       200:
 *         description: 登录成功
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/AuthResponse'
 *             example:
 *               success: true
 *               message: "登录成功"
 *               data:
 *                 accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 refreshToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 user:
 *                   id: "123e4567-e89b-12d3-a456-426614174000"
 *                   email: "admin@example.com"
 *                   username: "admin"
 *                   role: "admin"
 *                   isActive: true
 *                 expiresIn: "15m"
 *                 refreshExpiresIn: "7d"
 *               timestamp: "2025-09-22T07:00:00.000Z"
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         description: 请求过于频繁
 */
// 用户登录
publicRoutes.post('/login', ...routeGroups.authOperation, validators.user.login, withAsyncHandler(UserController.login));

/**
 * @swagger
 * /api/v1/users/refresh-token:
 *   post:
 *     tags: [Authentication]
 *     summary: 刷新访问令牌
 *     description: 使用刷新令牌获取新的访问令牌
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: 刷新令牌
 *             required: [refreshToken]
 *     responses:
 *       200:
 *         description: 刷新成功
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
 *                         accessToken:
 *                           type: string
 *                         refreshToken:
 *                           type: string
 *                         expiresIn:
 *                           type: string
 *                         refreshExpiresIn:
 *                           type: string
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
// 刷新令牌
publicRoutes.post('/refresh-token', ...routeGroups.authOperation, validators.user.refreshToken, withAsyncHandler(UserController.refreshToken));

/**
 * 认证路由组
 * 需要用户认证的路由
 */
const authRoutes = Router();

/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     tags: [Users]
 *     summary: 获取当前用户信息
 *     description: 获取当前登录用户的详细信息
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 成功获取用户信息
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
// 获取当前用户信息
authRoutes.get('/me', withAsyncHandler(UserController.getCurrentUser));

// 用户登出
authRoutes.post('/logout', withAsyncHandler(UserController.logout));

// 更新当前用户信息
authRoutes.put('/me', ...routeGroups.generalOperation, validators.user.update, withAsyncHandler(UserController.updateUser));

// 修改密码
authRoutes.post('/change-password', ...routeGroups.authOperation, validators.user.changePassword, withAsyncHandler(UserController.changePassword));

/**
 * 管理员路由组
 * 需要管理员权限的路由
 */
const adminRoutes = Router();

/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     tags: [Users]
 *     summary: 获取用户列表
 *     description: 分页获取用户列表（仅管理员）
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/SortByParam'
 *       - $ref: '#/components/parameters/SortOrderParam'
 *       - $ref: '#/components/parameters/SearchParam'
 *     responses:
 *       200:
 *         description: 成功获取用户列表
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 *             example:
 *               success: true
 *               message: "用户列表获取成功"
 *               data:
 *                 data:
 *                   - id: "123e4567-e89b-12d3-a456-426614174000"
 *                     email: "admin@example.com"
 *                     username: "admin"
 *                     role: "admin"
 *                     isActive: true
 *                     createdAt: "2025-09-22T07:00:00.000Z"
 *                 pagination:
 *                   page: 1
 *                   limit: 10
 *                   total: 1
 *                   totalPages: 1
 *                   hasNext: false
 *                   hasPrev: false
 *               timestamp: "2025-09-22T07:00:00.000Z"
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
// 获取用户列表
adminRoutes.get('/', validators.common.pagination, withAsyncHandler(UserController.getUsers));

// 获取用户统计信息
adminRoutes.get('/stats', withAsyncHandler(UserController.getUserStats));

// 根据ID获取用户信息
adminRoutes.get('/:id', validators.user.params, withAsyncHandler(UserController.getUserById));

// 更新用户信息（管理员操作）
adminRoutes.put('/:id', ...routeGroups.generalOperation, validators.user.params, validators.user.update, withAsyncHandler(UserController.updateUser));

// 删除用户
adminRoutes.delete('/:id', ...routeGroups.sensitiveOperation, validators.user.params, withAsyncHandler(UserController.deleteUser));

// 切换用户状态
adminRoutes.patch('/:id/toggle-status', ...routeGroups.sensitiveOperation, validators.user.params, withAsyncHandler(UserController.toggleUserStatus));

/**
 * 组合所有路由
 */
// 挂载公开路由
router.use('/', publicRoutes);

// 挂载认证路由
router.use('/', ...routeGroups.authenticated, authRoutes);

// 挂载管理员路由
router.use('/', ...routeGroups.admin, adminRoutes);

export default router;
