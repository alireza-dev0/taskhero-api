import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { TaskPriority, TaskStatus } from '../../prisma/generated/client';

export class CreateTaskDto {
    @IsString({ message: 'عنوان باید متن باشد' })
    @IsNotEmpty({ message: 'عنوان الزامی است' })
    @MaxLength(200, { message: 'عنوان نباید بیشتر از ۲۰۰ کاراکتر باشد' })
    title: string;

    @IsOptional()
    @IsString({ message: 'توضیحات باید متن باشد' })
    @MaxLength(2000, { message: 'توضیحات نباید بیشتر از ۲۰۰۰ کاراکتر باشد' })
    description?: string;

    @IsOptional()
    @IsEnum(TaskPriority, { message: 'اولویت وارد شده معتبر نیست' })
    priority?: TaskPriority;

    @IsOptional()
    @IsEnum(TaskStatus, { message: 'وضعیت وارد شده معتبر نیست' })
    status?: TaskStatus;
}
