import { Body, Controller, HttpCode, HttpStatus, Post, Res } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import * as bcrypt from 'bcrypt';
import type { Response } from 'express';
import { userPublicSelect, invalidCredentials, throwIfDuplicateEmail } from '../common/utils/auth.utils';
import { PrismaService } from '../prisma/prisma.service';
import { ACCESS_TOKEN_COOKIE, getAccessTokenCookieOptions } from './auth-cookie';
import { SignInDto } from './dto/sign-in.dto';
import { SignUpDto } from './dto/sign-up.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
    ) {}

    @Post('sign-up')
    @ApiOperation({ summary: 'ثبت‌نام' })
    async signUp(@Body() dto: SignUpDto, @Res({ passthrough: true }) res: Response) {
        const password = await bcrypt.hash(dto.password, 10);

        try {
            const user = await this.prisma.user.create({
                data: {
                    name: dto.name,
                    email: dto.email,
                    password,
                },
                select: userPublicSelect,
            });

            await this.setAccessTokenCookie(res, user.id);
            return user;
        } catch (error) {
            throwIfDuplicateEmail(error);
        }
    }

    @Post('sign-in')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'ورود' })
    async signIn(@Body() dto: SignInDto, @Res({ passthrough: true }) res: Response) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (!user) {
            invalidCredentials();
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid) {
            invalidCredentials();
        }

        await this.setAccessTokenCookie(res, user.id);
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }

    @Post('logout')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'خروج' })
    logout(@Res({ passthrough: true }) res: Response) {
        res.clearCookie(ACCESS_TOKEN_COOKIE, getAccessTokenCookieOptions());
        return { message: 'با موفقیت خارج شدید' };
    }

    private async setAccessTokenCookie(res: Response, userId: string) {
        const token = await this.jwtService.signAsync({ sub: userId });
        res.cookie(ACCESS_TOKEN_COOKIE, token, getAccessTokenCookieOptions());
    }
}
