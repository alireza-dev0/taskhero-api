import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateProjectDto {
    @IsString({ message: 'عنوان باید متن باشد' })
    @IsNotEmpty({ message: 'عنوان الزامی است' })
    @MaxLength(200, { message: 'عنوان نباید بیشتر از ۲۰۰ کاراکتر باشد' })
    title: string;

    @IsOptional()
    @IsString({ message: 'توضیحات باید متن باشد' })
    @MaxLength(2000, { message: 'توضیحات نباید بیشتر از ۲۰۰۰ کاراکتر باشد' })
    description?: string;
}
