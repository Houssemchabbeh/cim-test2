import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { mkdirSync } from 'fs';
import { dirname } from 'path';
import { EtudiantsModule } from './etudiants/etudiants.module';
import { CoursModule } from './cours/cours.module';
import { CoursEtudiantModule } from './cours-etudiant/cours-etudiant.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService): TypeOrmModuleOptions => {
        const common = {
          autoLoadEntities: true,
          synchronize: true, // dev only: use migrations in production
        };

        if (config.get('DB_TYPE', 'sqlite') === 'postgres') {
          return {
            type: 'postgres',
            host: config.get('DB_HOST', 'localhost'),
            port: Number(config.get('DB_PORT', 5432)),
            username: config.get('DB_USER', 'school'),
            password: config.get('DB_PASSWORD', 'school'),
            database: config.get('DB_NAME', 'school'),
            ...common,
          };
        }

        const database = config.get<string>('DB_PATH', 'data/school.sqlite');
        mkdirSync(dirname(database), { recursive: true });
        return { type: 'better-sqlite3', database, ...common };
      },
    }),
    EtudiantsModule,
    CoursModule,
    CoursEtudiantModule,
  ],
})
export class AppModule {}
