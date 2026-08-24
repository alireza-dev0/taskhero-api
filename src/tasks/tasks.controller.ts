import { Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@ApiTags('Tasks')
@ApiCookieAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/tasks')
export class TasksController {
    constructor(private readonly prisma: PrismaService) {}

    @Get()
    @ApiOperation({ summary: 'لیست تسک‌های پروژه' })
    async findAll(@CurrentUser() user: AuthUser, @Param('projectId') projectId: string) {
        await this.getOwnedProject(projectId, user.id);

        return this.prisma.task.findMany({
            where: { projectId },
            orderBy: { createdAt: 'desc' },
        });
    }

    @Post()
    @ApiOperation({ summary: 'ایجاد تسک' })
    async create(@CurrentUser() user: AuthUser, @Param('projectId') projectId: string, @Body() dto: CreateTaskDto) {
        await this.getOwnedProject(projectId, user.id);

        return this.prisma.task.create({
            data: {
                title: dto.title,
                description: dto.description,
                priority: dto.priority,
                status: dto.status,
                projectId,
            },
        });
    }

    @Get(':id')
    @ApiOperation({ summary: 'جزئیات تسک' })
    async findOne(@CurrentUser() user: AuthUser, @Param('projectId') projectId: string, @Param('id') id: string) {
        await this.getOwnedProject(projectId, user.id);
        return this.getOwnedTask(id, projectId);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'ویرایش تسک' })
    async update(
        @CurrentUser() user: AuthUser,
        @Param('projectId') projectId: string,
        @Param('id') id: string,
        @Body() dto: UpdateTaskDto,
    ) {
        await this.getOwnedProject(projectId, user.id);
        await this.getOwnedTask(id, projectId);

        return this.prisma.task.update({
            where: { id },
            data: {
                title: dto.title,
                description: dto.description,
                priority: dto.priority,
                status: dto.status,
            },
        });
    }

    @Delete(':id')
    @ApiOperation({ summary: 'حذف تسک' })
    async remove(@CurrentUser() user: AuthUser, @Param('projectId') projectId: string, @Param('id') id: string) {
        await this.getOwnedProject(projectId, user.id);
        await this.getOwnedTask(id, projectId);

        await this.prisma.task.delete({
            where: { id },
        });

        return { message: 'تسک با موفقیت حذف شد' };
    }

    private async getOwnedProject(projectId: string, ownerId: string) {
        const project = await this.prisma.project.findFirst({
            where: { id: projectId, ownerId },
            select: { id: true },
        });

        if (!project) {
            throw new NotFoundException('پروژه پیدا نشد');
        }

        return project;
    }

    private async getOwnedTask(id: string, projectId: string) {
        const task = await this.prisma.task.findFirst({
            where: { id, projectId },
        });

        if (!task) {
            throw new NotFoundException('تسک پیدا نشد');
        }

        return task;
    }
}
