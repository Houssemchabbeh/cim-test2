import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CoursEtudiant } from './entities/cours-etudiant.entity';
import { Etudiant } from '../etudiants/entities/etudiant.entity';
import { Cours } from '../cours/entities/cours.entity';
import { CreateCoursEtudiantDto } from './dto/create-cours-etudiant.dto';
import { UpdateCoursEtudiantDto } from './dto/update-cours-etudiant.dto';

@Injectable()
export class CoursEtudiantService {
  constructor(
    @InjectRepository(CoursEtudiant)
    private readonly repo: Repository<CoursEtudiant>,
    @InjectRepository(Etudiant)
    private readonly etudiants: Repository<Etudiant>,
    @InjectRepository(Cours)
    private readonly cours: Repository<Cours>,
  ) {}

  async create(dto: CreateCoursEtudiantDto): Promise<CoursEtudiant> {
    await this.assertExist(dto.etudiantId, dto.coursId);
    await this.assertNotEnrolled(dto.etudiantId, dto.coursId);
    const saved = await this.repo.save(this.repo.create(dto));
    return this.findOne(saved.id);
  }

  findAll(): Promise<CoursEtudiant[]> {
    return this.repo.find({ relations: { etudiant: true, cours: true } });
  }

  async findOne(id: number): Promise<CoursEtudiant> {
    const row = await this.repo.findOne({
      where: { id },
      relations: { etudiant: true, cours: true },
    });
    if (!row) throw new NotFoundException(`Inscription ${id} introuvable`);
    return row;
  }

  async update(id: number, dto: UpdateCoursEtudiantDto): Promise<CoursEtudiant> {
    const row = await this.findOne(id);
    const etudiantId = dto.etudiantId ?? row.etudiantId;
    const coursId = dto.coursId ?? row.coursId;

    if (etudiantId !== row.etudiantId || coursId !== row.coursId) {
      await this.assertExist(etudiantId, coursId);
      await this.assertNotEnrolled(etudiantId, coursId);
    }
    // Les relations chargées prendraient le pas sur les colonnes FK : on les retire.
    const { etudiant, cours, ...columns } = row;
    await this.repo.save({ ...columns, ...dto });
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const row = await this.findOne(id);
    await this.repo.remove(row);
  }

  private async assertExist(etudiantId: number, coursId: number) {
    if (!(await this.etudiants.existsBy({ id: etudiantId }))) {
      throw new NotFoundException(`Etudiant ${etudiantId} introuvable`);
    }
    if (!(await this.cours.existsBy({ id: coursId }))) {
      throw new NotFoundException(`Cours ${coursId} introuvable`);
    }
  }

  private async assertNotEnrolled(etudiantId: number, coursId: number) {
    if (await this.repo.existsBy({ etudiantId, coursId })) {
      throw new ConflictException(
        `L'étudiant ${etudiantId} est déjà inscrit au cours ${coursId}`,
      );
    }
  }
}
