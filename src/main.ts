import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { ValidationExceptionFilter } from './common/filters/validation-exception.filter';
import { AppValidationPipe } from './common/pipes/validation.pipe';
import { getCorsOrigins } from './config/cors.config';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.use(cookieParser());
    app.enableCors({
        origin: getCorsOrigins(),
        credentials: true,
    });
    app.useGlobalPipes(new AppValidationPipe());
    app.useGlobalFilters(new ValidationExceptionFilter());

    const swaggerConfig = new DocumentBuilder()
        .setTitle('TaskHero API')
        .setDescription('TaskHero backend API')
        .setVersion('1.0')
        .addCookieAuth('access_token')
        .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('docs', app, document);

    await app.listen(process.env.PORT ?? 7700);
}

void bootstrap();
