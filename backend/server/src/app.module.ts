import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { EventsModule } from './modules/events/events.module';
import { AiModule } from './modules/ai/ai.module';
import { OccasionsModule } from './modules/occasions/occasions.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { WorkflowModule } from './modules/workflow/workflow.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env.local', '.env'] }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dbUrl = config.get<string>('DATABASE_URL') ?? '';
        const useSQLite = !dbUrl || dbUrl.startsWith('sqlite');
        if (useSQLite) {
          return {
            type: 'better-sqlite3',
            database: './hostify_dev.db',
            autoLoadEntities: true,
            synchronize: true,
            logging: false,
          } as any;
        }
        return {
          type: 'postgres',
          url: dbUrl,
          autoLoadEntities: true,
          synchronize: config.get('NODE_ENV') !== 'production',
          logging: config.get('NODE_ENV') === 'development',
          ssl: config.get('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
        };
      },
    }),

    // Rate limiting: 60 req/min globally, AI endpoints can override
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000, limit: 10 },
      { name: 'medium', ttl: 10000, limit: 50 },
      { name: 'long', ttl: 60000, limit: 100 },
    ]),

    AuthModule,
    UsersModule,
    EventsModule,
    AiModule,
    OccasionsModule,
    PaymentsModule,
    WorkflowModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
