import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import { ValidationException } from '../exceptions/validation.exception';

@Catch(ValidationException)
export class ValidationExceptionFilter implements ExceptionFilter {
    catch(exception: ValidationException, host: ArgumentsHost) {
        const response = host.switchToHttp().getResponse<Response>();

        response.status(HttpStatus.BAD_REQUEST).json({
            message: 'اطلاعات ارسال شده معتبر نیست',
            fields: exception.fields,
        });
    }
}
