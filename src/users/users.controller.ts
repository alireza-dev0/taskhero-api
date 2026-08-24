import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import * as bcrypt from 'bcrypt';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { userPublicSelect } from '../common/utils/auth.utils';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('Users')
@ApiCookieAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
    constructor(private readonly prisma: PrismaService) {}

    @Get('me')
    @ApiOperation({ summary: 'پروفایل کاربر جاری' })
    me(@CurrentUser() user: AuthUser) {
        return user;
    }

    @Patch('me')
    @ApiOperation({ summary: 'ویرایش پروفایل' })
    async updateMe(@CurrentUser() user: AuthUser, @Body() dto: UpdateUserDto) {
        const data: { name?: string; password?: string } = {};

        if (dto.name !== undefined) {
            data.name = dto.name;
        }

        if (dto.password !== undefined) {
            data.password = await bcrypt.hash(dto.password, 10);
        }

        return this.prisma.user.update({
            where: { id: user.id },
            data,
            select: userPublicSelect,
        });
    }
}
