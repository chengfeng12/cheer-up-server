import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

export interface ErrorResponse {
  success: false;
  code: string;
  message: string;
  statusCode: number;
  timestamp: string;
  path: string;
  details?: any;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let errorResponse: ErrorResponse;
    let status: number;

    if (exception instanceof HttpException) {
      const exceptionResponse = exception.getResponse();
      const message = typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse as any).message || exception.message;

      status = exception.getStatus();

      errorResponse = {
        success: false,
        code: this.getErrorCode(status),
        message: this.getErrorMessage(status, message),
        statusCode: status,
        timestamp: new Date().toISOString(),
        path: request.url,
        details: (exceptionResponse as any).details,
      };
    } else {
      // 未知错误
      this.logger.error(
        `未处理的异常: ${exception}`,
        (exception as Error).stack,
      );

      status = HttpStatus.INTERNAL_SERVER_ERROR;
      const errorMessage = exception instanceof Error ? exception.message : String(exception);
      errorResponse = {
        success: false,
        code: '500',
        message: `服务器内部错误: ${errorMessage}`, // Temporarily expose error for debugging
        statusCode: status,
        timestamp: new Date().toISOString(),
        path: request.url,
      };
    }

    // 记录错误日志
    this.logger.error(
      `${request.method} ${request.url} - ${status} - ${errorResponse.message}`,
      exception instanceof Error ? exception.stack : exception,
    );

    // 始终返回 HTTP 200，但保留响应体中的 statusCode 业务码
    // response.status(status).json(errorResponse);
    response.status(HttpStatus.OK).json(errorResponse);
  }

  private getErrorCode(status: number): string {
    const errorCodeMap: Record<number, string> = {
      400: '400',
      401: '401',
      403: '403',
      404: '404',
      409: '409',
      422: '422',
      429: '429',
      500: '500',
      502: '502',
      503: '503',
      504: '504',
    };

    return errorCodeMap[status] || '500';
  }

  private getErrorMessage(status: number, originalMessage?: string): string {
    // 针对特定状态码提供用户友好的错误消息
    const messageMap: Record<number, string> = {
      400: '请求参数有误，请检查后重试',
      // 401 removed to allow original message pass through
      403: '没有权限执行此操作',
      404: '请求的资源不存在',
      409: '数据冲突，可能已被其他人修改',
      422: '数据验证失败，请检查输入内容',
      429: '请求过于频繁，请稍后再试',
      500: '服务器内部错误，请稍后重试',
      502: '服务器网关错误，请稍后重试',
      503: '服务暂时不可用，请稍后重试',
      504: '服务器响应超时，请稍后重试',
    };

    // 对于 401 错误，检查是否是 token 过期
    if (status === 401) {
      if (originalMessage?.includes('jwt') || originalMessage?.includes('expired')) {
        return '登录已过期，请重新登录';
      }
      if (originalMessage?.includes('unauthorized') || originalMessage?.includes('token')) {
        return '未授权访问，请先登录';
      }
      // 如果有原始消息（如“用户名或密码错误”），直接返回
      if (originalMessage) {
        return originalMessage;
      }
      return '未授权访问，请先登录';
    }

    return messageMap[status] || originalMessage || '服务器错误，请稍后重试';
  }
}