import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
      ConfigModule.forRoot({ isGlobal: true }), // loads .env
      MongooseModule.forRootAsync({
        inject: [ConfigService],
        useFactory: (config) => ({
          uri: config.get('MONGO_URI'),
        }),
      }),
      UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
