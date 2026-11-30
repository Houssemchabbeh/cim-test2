import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoursEtudiant } from './entities/cours-etudiant.entity';
import { EtudiantsModule } from '../etudiants/etudiants.module';
import { CoursModule } from '../cours/cours.module';
import { CoursEtudiantController } from './cours-etudiant.controller';
import { CoursEtudiantService } from './cours-etudiant.service';

@Module({
  imports: [TypeOrmModule.forFeature([CoursEtudiant]), EtudiantsModule, CoursModule],
  controllers: [CoursEtudiantController],
  providers: [CoursEtudiantService],
  exports: [CoursEtudiantService],
})
export class CoursEtudiantModule {}
