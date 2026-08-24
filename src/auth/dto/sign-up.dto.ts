import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class SignUpDto {
    @IsString({ message: 'نام باید متن باشد' })
    @IsNotEmpty({ message: 'نام الزامی است' })
    @MaxLength(100, { message: 'نام نباید بیشتر از ۱۰۰ کاراکتر باشد' })
    name: string;

    @IsEmail({}, { message: 'ایمیل وارد شده معتبر نیست' })
    email: string;

    @IsString({ message: 'رمز عبور باید متن باشد' })
    @IsNotEmpty({ message: 'رمز عبور الزامی است' })
    @MinLength(8, { message: 'رمز عبور باید حداقل ۸ کاراکتر باشد' })
    password: string;
}
