import { HttpException, HttpStatus } from '@nestjs/common';

export class ValidationException extends HttpException {
    constructor(public readonly fields: Record<string, string[]>) {
        super(
            {
                message: 'اطلاعات ارسال شده معتبر نیست',
                fields,
            },
            HttpStatus.BAD_REQUEST,
        );
    }
}
