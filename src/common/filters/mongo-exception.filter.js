import { Catch, ArgumentsHost, HttpException, BadRequestException, ConflictException, InternalServerErrorException } from '@nestjs/common';

/**
 * Global exception filter to translate Mongo/Mongoose errors to meaningful HTTP errors
 */
@Catch()
export class MongoExceptionFilter {
  catch(exception, host) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    // Pass through already mapped HttpExceptions
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const resBody = exception.getResponse();
      return response.status(status).json(this._formatBody(status, request, resBody));
    }

    // MongoServerError (e.g., duplicate key)
    // For Node driver v4+ and mongoose 6/7, duplicate key => name = 'MongoServerError', code = 11000
    if (exception && (exception.name === 'MongoServerError' || exception.code === 11000)) {
      const details = this._parseDuplicateKeyError(exception);
      const err = new ConflictException(details.message, { description: 'Duplicate key', cause: exception });
      const status = err.getStatus();
      return response.status(status).json(this._formatBody(status, request, {
        message: details.message,
        error: 'Conflict',
        details: details.details,
      }));
    }

    // Mongoose ValidationError
    if (exception && exception.name === 'ValidationError') {
      const messages = Object.values(exception.errors || {}).map(e => e.message);
      const err = new BadRequestException(messages.length ? messages : exception.message, { cause: exception });
      const status = err.getStatus();
      return response.status(status).json(this._formatBody(status, request, {
        message: messages.length ? messages : exception.message,
        error: 'Bad Request',
      }));
    }

    // Mongoose CastError (invalid ObjectId, etc.)
    if (exception && exception.name === 'CastError') {
      const message = `Invalid ${exception.path || 'value'}: ${exception.value}`;
      const err = new BadRequestException(message, { cause: exception });
      const status = err.getStatus();
      return response.status(status).json(this._formatBody(status, request, {
        message,
        error: 'Bad Request',
      }));
    }

    // Fallback for any other unexpected errors
    const err = new InternalServerErrorException('Internal server error');
    const status = err.getStatus();

    // Optionally log the original error to console (could be replaced by a proper logger)
    // eslint-disable-next-line no-console
    console.error('[UNEXPECTED ERROR]', exception);

    return response.status(status).json(this._formatBody(status, request, {
      message: 'Internal server error',
      error: 'Internal Server Error',
    }));
  }

  _parseDuplicateKeyError(exception) {
    const keyValue = exception.keyValue || this._extractKeyValueFromMessage(exception.message);
    const fields = keyValue ? Object.keys(keyValue) : [];
    const details = { keyValue, fields };
    const message = fields.length
      ? `Duplicate value for field${fields.length > 1 ? 's' : ''}: ${fields.join(', ')}`
      : 'Duplicate key error';
    return { message, details };
  }

  _extractKeyValueFromMessage(message = '') {
    // Try to parse patterns like: E11000 duplicate key error collection: db.users index: email_1 dup key: { email: "a@a.com" }
    try {
      const match = message.match(/dup key:\s*\{([^}]+)}/i);
      if (!match) return null;
      const obj = {};
      match[1].split(',').forEach(pair => {
        const [rawKey, rawVal] = pair.split(':');
        if (!rawKey || !rawVal) return;
        const key = rawKey.trim();
        const val = rawVal.trim().replace(/^\"|\"$/g, '');
        obj[key] = val;
      });
      return obj;
    } catch (_) {
      return null;
    }
  }

  _formatBody(status, request, payload) {
    // Normalize various payload shapes returned by HttpException.getResponse()
    let message = 'Error';
    let error = undefined;
    let details = undefined;

    if (typeof payload === 'string') {
      message = payload;
    } else if (payload && typeof payload === 'object') {
      if (Array.isArray(payload.message)) {
        message = payload.message;
      } else if (payload.message) {
        message = payload.message;
      }
      if (payload.error) error = payload.error;
      if (payload.details) details = payload.details;
    }

    return {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request?.url,
      message,
      ...(error ? { error } : {}),
      ...(details ? { details } : {}),
    };
  }
}
