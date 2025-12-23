import { HttpException, HttpStatus } from '@nestjs/common';

export class TokenExpiredException extends HttpException {
  constructor(message: string = '登录已过期，请重新登录') {
    super(
      {
        success: false,
        code: '401',
        message,
        statusCode: HttpStatus.UNAUTHORIZED,
        details: {
          expiredAt: new Date().toISOString(),
          action: 'REQUIRE_RE_LOGIN',
        },
      },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class InvalidTokenException extends HttpException {
  constructor(message: string = '令牌无效，请重新登录') {
    super(
      {
        success: false,
        code: '401',
        message,
        statusCode: HttpStatus.UNAUTHORIZED,
        details: {
          action: 'REQUIRE_RE_LOGIN',
        },
      },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class UnauthorizedException extends HttpException {
  constructor(message: string = '未授权访问，请先登录') {
    super(
      {
        success: false,
        code: '401',
        message,
        statusCode: HttpStatus.UNAUTHORIZED,
        details: {
          action: 'REQUIRE_LOGIN',
        },
      },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class ForbiddenException extends HttpException {
  constructor(message: string = '没有权限执行此操作') {
    super(
      {
        success: false,
        code: '403',
        message,
        statusCode: HttpStatus.FORBIDDEN,
        details: {
          action: 'CONTACT_ADMIN',
        },
      },
      HttpStatus.FORBIDDEN,
    );
  }
}

export class ResourceNotFoundException extends HttpException {
  constructor(resource: string = '资源') {
    super(
      {
        success: false,
        code: '404',
        message: `${resource}不存在`,
        statusCode: HttpStatus.NOT_FOUND,
        details: {
          resource,
        },
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class ConflictException extends HttpException {
  constructor(message: string = '数据冲突，可能已被其他人修改') {
    super(
      {
        success: false,
        code: '409',
        message,
        statusCode: HttpStatus.CONFLICT,
        details: {
          action: 'REFRESH_AND_RETRY',
        },
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class ValidationException extends HttpException {
  constructor(errors: any[], message: string = '数据验证失败，请检查输入内容') {
    super(
      {
        success: false,
        code: '422',
        message,
        statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        details: {
          errors,
        },
      },
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}

export class TooManyRequestsException extends HttpException {
  constructor(retryAfter?: number, message: string = '请求过于频繁，请稍后再试') {
    super(
      {
        success: false,
        code: '429',
        message,
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        details: {
          retryAfter,
          action: 'WAIT_AND_RETRY',
        },
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}