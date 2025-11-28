import winston from 'winston';
import path from 'path';

// 日志级别和颜色配置
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue',
};

winston.addColors(logColors);

// 日志格式化
const developmentFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.colorize({ all: true }),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    return `${timestamp} [${level}]: ${stack || message}`;
  })
);

const productionFormat = winston.format.combine(winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), winston.format.errors({ stack: true }), winston.format.json());

// 获取环境变量，默认为 development
const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

// 启动时输出配置信息
console.log(`🔧 Logger Configuration:
  Environment: ${nodeEnv}
  Log Level: ${process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug')}
  Production Mode: ${isProduction}
`);

// 创建传输器
const transports: winston.transport[] = [
  // 控制台输出
  new winston.transports.Console({
    level: isProduction ? 'warn' : 'debug',
    format: isProduction ? productionFormat : developmentFormat,
  }),
];

// 生产环境添加文件日志
if (isProduction) {
  const logDir = path.join(process.cwd(), 'logs');

  transports.push(
    // 错误日志
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      format: productionFormat,
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
    }),
    // 综合日志
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      format: productionFormat,
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
    })
  );
}

// 创建 logger 实例
export const logger = winston.createLogger({
  levels: logLevels,
  level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
  transports,
  exitOnError: false,
});

// 健康检查函数
export const testLogger = () => {
  logger.error('❌ 错误日志测试');
  logger.warn('⚠️ 警告日志测试');
  logger.info('ℹ️ 信息日志测试');
  logger.http('🌐 HTTP日志测试');
  logger.debug('🐛 调试日志测试');
};

// 启动时测试日志系统
if (process.env.NODE_ENV !== 'test') {
  setTimeout(() => {
    logger.info('🚀 Logger system initialized successfully');
    if (process.env.LOG_LEVEL === 'debug') {
      logger.debug('🔍 Debug mode enabled - showing all log levels');
    }
  }, 100);
}

// HTTP 请求日志流
export const morganStream = {
  write: (message: string) => {
    logger.http(message.trim());
  },
};
