import { Router } from 'express';
import { RankingController } from '@controllers/rankingController';
import { routeGroups, validators, withAsyncHandler } from './middleware';

const router: Router = Router();

/**
 * 公开路由组
 * 无需认证的路由
 */
const publicRoutes = Router();

/**
 * @swagger
 * /api/v1/rankings:
 *   get:
 *     tags: [Rankings]
 *     summary: 获取排名列表
 *     description: 支持分页、搜索、筛选、排序的排名列表
 *     security: []
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [id, name, score, rankPosition, createdAt, updatedAt]
 *           default: rankPosition
 *         description: 排序字段
 *       - $ref: '#/components/parameters/SortOrderParam'
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: 按姓名搜索
 *       - in: query
 *         name: minScore
 *         schema:
 *           type: integer
 *           minimum: 0
 *           maximum: 1000
 *         description: 最小分数
 *       - in: query
 *         name: maxScore
 *         schema:
 *           type: integer
 *           minimum: 0
 *           maximum: 1000
 *         description: 最大分数
 *       - in: query
 *         name: grade
 *         schema:
 *           type: string
 *           enum: [S, A, B, C, D, E]
 *         description: 分数等级
 *     responses:
 *       200:
 *         description: 成功获取排名列表
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/PaginatedResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         data:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/Ranking'
 *             example:
 *               success: true
 *               message: "排名列表获取成功"
 *               data:
 *                 data:
 *                   - id: 1
 *                     name: "张三"
 *                     score: 950
 *                     rankPosition: 1
 *                     createdAt: "2025-09-22T07:00:00.000Z"
 *                     updatedAt: "2025-09-22T07:00:00.000Z"
 *                 pagination:
 *                   page: 1
 *                   limit: 10
 *                   total: 1
 *                   totalPages: 1
 *                   hasNext: false
 *                   hasPrev: false
 *               timestamp: "2025-09-22T07:00:00.000Z"
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
// 获取排名列表（支持分页、搜索、筛选、排序）
publicRoutes.get('/', validators.ranking.query, withAsyncHandler(RankingController.getRankings));

// 获取前N名排行榜
publicRoutes.get('/top', validators.ranking.topQuery, withAsyncHandler(RankingController.getTopRankings));

// 根据姓名搜索
publicRoutes.get('/search', validators.ranking.searchQuery, withAsyncHandler(RankingController.searchByName));

// 获取统计信息
publicRoutes.get('/stats', withAsyncHandler(RankingController.getRankingStats));

// 获取分数等级分布
publicRoutes.get('/grade-distribution', withAsyncHandler(RankingController.getScoreGradeDistribution));

// 获取指定ID的排名记录
publicRoutes.get('/:id', validators.ranking.params, withAsyncHandler(RankingController.getRankingById));

/**
 * 认证路由组
 * 需要用户认证的路由
 */
const authRoutes = Router();

// 导出排名数据
authRoutes.get('/export/csv', ...routeGroups.sensitiveOperation, validators.ranking.query, withAsyncHandler(RankingController.exportRankings));

// 获取排名趋势
authRoutes.get('/trends/history', withAsyncHandler(RankingController.getRankingTrends));

/**
 * 版主路由组
 * 需要版主或管理员权限的路由
 */
const moderatorRoutes = Router();

/**
 * @swagger
 * /api/v1/rankings:
 *   post:
 *     tags: [Rankings]
 *     summary: 创建排名记录
 *     description: 创建新的排名记录（需要版主或管理员权限）
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateRankingRequest'
 *           example:
 *             name: "李四"
 *             score: 850
 *     responses:
 *       201:
 *         description: 创建成功
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Ranking'
 *             example:
 *               success: true
 *               message: "排名记录创建成功"
 *               data:
 *                 id: 1
 *                 name: "李四"
 *                 score: 850
 *                 rankPosition: 2
 *                 createdAt: "2025-09-22T07:00:00.000Z"
 *                 updatedAt: "2025-09-22T07:00:00.000Z"
 *               timestamp: "2025-09-22T07:00:00.000Z"
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         description: 创建请求过于频繁
 */
// 创建排名记录
moderatorRoutes.post('/', ...routeGroups.createWithAuth, validators.ranking.create, withAsyncHandler(RankingController.createRanking));

// 更新排名记录
moderatorRoutes.put('/:id', ...routeGroups.generalOperation, validators.ranking.params, validators.ranking.update, withAsyncHandler(RankingController.updateRanking));

// 删除排名记录
moderatorRoutes.delete('/:id', ...routeGroups.sensitiveOperation, validators.ranking.params, withAsyncHandler(RankingController.deleteRanking));

// 批量删除排名记录
moderatorRoutes.post('/batch/delete', ...routeGroups.sensitiveOperation, validators.ranking.batchDelete, withAsyncHandler(RankingController.batchDeleteRankings));

/**
 * 管理员路由组
 * 仅管理员可访问的路由
 */
const adminRoutes = Router();

// 手动重新计算排名
adminRoutes.post('/recalculate', ...routeGroups.sensitiveOperation, withAsyncHandler(RankingController.recalculateRankings));

/**
 * 组合所有路由
 */
// 挂载公开路由
router.use('/', publicRoutes);

// 挂载认证路由
router.use('/', ...routeGroups.authenticated, authRoutes);

// 挂载版主路由
router.use('/', ...routeGroups.moderator, moderatorRoutes);

// 挂载管理员路由
router.use('/', ...routeGroups.admin, adminRoutes);

export default router;
