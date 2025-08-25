import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { MongoExceptionFilter } from './common/filters/mongo-exception.filter';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.enableCors();

    // Register global exception filter for Mongo/Mongoose and unexpected errors
    app.useGlobalFilters(new MongoExceptionFilter());

    // Read configuration from .env via ConfigService (loaded globally in AppModule)
    const configService = app.get(ConfigService);
    const port = Number(configService.get('PORT')) || 3000;

    await app.listen(port);
    console.log(`🚀 Server ready on http://localhost:${port}`);
}
bootstrap().then(r => {});
