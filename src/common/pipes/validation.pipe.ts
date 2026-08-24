import { ValidationPipe } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { ValidationException } from '../exceptions/validation.exception';

function flattenValidationErrors(errors: ValidationError[], parent?: string): Record<string, string[]> {
    const fields: Record<string, string[]> = {};

    for (const error of errors) {
        const property = parent ? `${parent}.${error.property}` : error.property;

        if (error.constraints) {
            fields[property] = Object.values(error.constraints);
        }

        if (error.children?.length) {
            Object.assign(fields, flattenValidationErrors(error.children, property));
        }
    }

    return fields;
}

export class AppValidationPipe extends ValidationPipe {
    constructor() {
        super({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
            exceptionFactory: (errors: ValidationError[]) => {
                return new ValidationException(flattenValidationErrors(errors));
            },
        });
    }
}
