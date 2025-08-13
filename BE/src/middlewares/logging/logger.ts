import { Request, Response, NextFunction } from 'express';

interface LogColors {
  reset: string;
  bright: string;
  dim: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  magenta: string;
  cyan: string;
  white: string;
}

const colors: LogColors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

const getStatusColor = (statusCode: number): string => {
  if (statusCode >= 200 && statusCode < 300) return colors.green;
  if (statusCode >= 300 && statusCode < 400) return colors.yellow;
  if (statusCode >= 400 && statusCode < 500) return colors.red;
  if (statusCode >= 500) return colors.magenta;
  return colors.white;
};

const getMethodColor = (method: string): string => {
  switch (method) {
    case 'GET': return colors.blue;
    case 'POST': return colors.green;
    case 'PUT': return colors.yellow;
    case 'PATCH': return colors.cyan;
    case 'DELETE': return colors.red;
    default: return colors.white;
  }
};

const getStatusEmoji = (statusCode: number): string => {
  if (statusCode >= 200 && statusCode < 300) return '✅';
  if (statusCode >= 300 && statusCode < 400) return '🔄';
  if (statusCode >= 400 && statusCode < 500) return '⚠️';
  if (statusCode >= 500) return '🚨';
  return '❓';
};

const getErrorMessage = (statusCode: number): string => {
  const errorMessages: { [key: number]: string } = {
    400: 'Bad Request - Yêu cầu không hợp lệ',
    401: 'Unauthorized - Chưa xác thực',
    403: 'Forbidden - Không có quyền truy cập',
    404: 'Not Found - Không tìm thấy tài nguyên',
    409: 'Conflict - Xung đột dữ liệu',
    422: 'Unprocessable Entity - Dữ liệu không thể xử lý',
    429: 'Too Many Requests - Quá nhiều yêu cầu',
    500: 'Internal Server Error - Lỗi máy chủ nội bộ',
    502: 'Bad Gateway - Gateway không hợp lệ',
    503: 'Service Unavailable - Dịch vụ không khả dụng',
    504: 'Gateway Timeout - Gateway timeout'
  };
  
  return errorMessages[statusCode] || 'Unknown Error - Lỗi không xác định';
};
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();

  console.log(`\n${colors.cyan}📥 INCOMING REQUEST${colors.reset}`);
  console.log(`${colors.dim}${timestamp}${colors.reset}`);
  console.log(`${getMethodColor(req.method)}${req.method}${colors.reset} ${colors.bright}${req.originalUrl}${colors.reset}`);

  if (req.body && Object.keys(req.body).length > 0) {
    console.log(`${colors.yellow}📦 Body:${colors.reset}`, JSON.stringify(req.body, null, 2));
  }

  if (req.query && Object.keys(req.query).length > 0) {
    console.log(`${colors.blue}🔍 Query:${colors.reset}`, req.query);
  }

  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    const statusColor = getStatusColor(statusCode);
    const emoji = getStatusEmoji(statusCode);

    console.log(`\n${colors.cyan}📤 OUTGOING RESPONSE${colors.reset}`);
    console.log(`${colors.dim}${new Date().toISOString()}${colors.reset}`);
    console.log(`${getMethodColor(req.method)}${req.method}${colors.reset} ${colors.bright}${req.originalUrl}${colors.reset}`);
    console.log(`${emoji} Status: ${statusColor}${statusCode}${colors.reset}`);

    if (statusCode >= 400) {
      console.log(`${colors.red}❌ Error: ${getErrorMessage(statusCode)}${colors.reset}`);
    } else {
      console.log(`${colors.green}✨ Success${colors.reset}`);
    }

    console.log(`${colors.cyan}⏱️  Duration: ${duration}ms${colors.reset}`);
    console.log(`${colors.dim}${"─".repeat(80)}${colors.reset}\n`);
  });

  next();
};



export const errorLogger = (error: any, req: Request, res: Response, next: NextFunction) => {
  const timestamp = new Date().toISOString();
  
  console.log(`\n${colors.red}🚨 ERROR OCCURRED${colors.reset}`);
  console.log(`${colors.dim}${timestamp}${colors.reset}`);
  console.log(`${getMethodColor(req.method)}${req.method}${colors.reset} ${colors.bright}${req.originalUrl}${colors.reset}`);
  console.log(`${colors.red}💥 Error Message: ${error.message}${colors.reset}`);
  console.log(`${colors.red}📍 Error Stack:${colors.reset}`);
  console.log(`${colors.dim}${error.stack}${colors.reset}`);
  
  if (req.body && Object.keys(req.body).length > 0) {
    console.log(`${colors.yellow}📦 Request Body:${colors.reset}`, JSON.stringify(req.body, null, 2));
  }
  
  console.log(`${colors.dim}${'─'.repeat(80)}${colors.reset}\n`);
  
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: error.message || "Internal server error",
    ...(process.env.NODE_ENV === 'development' && { 
      error: error.message,
      stack: error.stack 
    })
  });
};
