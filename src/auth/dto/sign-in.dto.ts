import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SignInDto {
    @IsEmail({}, { message: 'ایمیل وارد شده معتبر نیست' })
    email: string;

    @IsString({ message: 'رمز عبور باید متن باشد' })
    @IsNotEmpty({ message: 'رمز عبور الزامی است' })
    password: string;
}
