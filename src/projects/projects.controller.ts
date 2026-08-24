import { Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@ApiTags('Projects')
@ApiCookieAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectsController {
    constructor(private readonly prisma: PrismaService) {}

    @Get()
    @ApiOperation({ summary: 'لیست پروژه‌ها' })
    findAll(@CurrentUser() user: AuthUser) {
        return this.prisma.project.findMany({
            where: { ownerId: user.id },
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { tasks: true },
                },
            },
        });
    }

    @Post()
    @ApiOperation({ summary: 'ایجاد پروژه' })
    create(@CurrentUser() user: AuthUser, @Body() dto: CreateProjectDto) {
        return this.prisma.project.create({
            data: {
                title: dto.title,
                description: dto.description,
                ownerId: user.id,
            },
        });
    }

    @Get(':id')
    @ApiOperation({ summary: 'جزئیات پروژه' })
    async findOne(@CurrentUser() user: AuthUser, @Param('id') id: string) {
        return this.getOwnedProject(id, user.id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'ویرایش پروژه' })
    async update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateProjectDto) {
        await this.getOwnedProject(id, user.id);

        return this.prisma.project.update({
            where: { id },
            data: {
                title: dto.title,
                description: dto.description,
            },
        });
    }

    @Delete(':id')
    @ApiOperation({ summary: 'حذف پروژه' })
    async remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
        await this.getOwnedProject(id, user.id);

        await this.prisma.project.delete({
            where: { id },
        });

        return { message: 'پروژه با موفقیت حذف شد' };
    }

    private async getOwnedProject(id: string, ownerId: string) {
        const project = await this.prisma.project.findFirst({
            where: { id, ownerId },
            include: {
                _count: {
                    select: { tasks: true },
                },
            },
        });

        if (!project) {
            throw new NotFoundException('پروژه پیدا نشد');
        }

        return project;
    }
}
