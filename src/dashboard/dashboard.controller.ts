import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TaskPriority, TaskStatus } from '../prisma/generated/client';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Dashboard')
@ApiCookieAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
    constructor(private readonly prisma: PrismaService) {}

    @Get()
    @ApiOperation({ summary: 'نمای کلی بهره‌وری' })
    async overview(@CurrentUser() user: AuthUser) {
        const ownedTasks = { project: { ownerId: user.id } };

        const [totalProjects, totalTasks, completedTasks, pendingTasks, priorityGroups] = await Promise.all([
            this.prisma.project.count({
                where: { ownerId: user.id },
            }),
            this.prisma.task.count({
                where: ownedTasks,
            }),
            this.prisma.task.count({
                where: { ...ownedTasks, status: TaskStatus.DONE },
            }),
            this.prisma.task.count({
                where: { ...ownedTasks, status: { not: TaskStatus.DONE } },
            }),
            this.prisma.task.groupBy({
                by: ['priority'],
                where: ownedTasks,
                _count: { _all: true },
            }),
        ]);

        const prioritySummary = {
            [TaskPriority.LOW]: 0,
            [TaskPriority.MEDIUM]: 0,
            [TaskPriority.HIGH]: 0,
        };

        for (const group of priorityGroups) {
            prioritySummary[group.priority] = group._count._all;
        }

        return {
            totalProjects,
            totalTasks,
            completedTasks,
            pendingTasks,
            prioritySummary,
        };
    }
}
