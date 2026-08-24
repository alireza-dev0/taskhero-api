import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Prisma } from '../../prisma/generated/client';

export const userPublicSelect = {
    id: true,
    name: true,
    email: true,
    createdAt: true,
    updatedAt: true,
} as const;

export function isUniqueConstraintError(error: unknown): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

export function throwIfDuplicateEmail(error: unknown): never {
    if (isUniqueConstraintError(error)) {
        throw new ConflictException('این ایمیل قبلا ثبت شده است');
    }

    throw error;
}

export function invalidCredentials(): never {
    throw new UnauthorizedException('ایمیل یا رمز عبور اشتباه است');
}
