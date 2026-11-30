import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cours } from './entities/cours.entity';
import { CreateCoursDto } from './dto/create-cours.dto';
import { UpdateCoursDto } from './dto/update-cours.dto';

@Injectable()
export class CoursService {
  constructor(
    @InjectRepository(Cours)
    private readonly repo: Repository<Cours>,
  ) {}

  async create(dto: CreateCoursDto): Promise<Cours> {
    await this.assertCodeFree(dto.code);
    return this.repo.save(this.repo.create(dto));
  }

  findAll(): Promise<Cours[]> {
    return this.repo.find({ relations: { inscriptions: { etudiant: true } } });
  }

  async findOne(id: number): Promise<Cours> {
    const cours = await this.repo.findOne({
      where: { id },
      relations: { inscriptions: { etudiant: true } },
    });
    if (!cours) throw new NotFoundException(`Cours ${id} introuvable`);
    return cours;
  }

  async update(id: number, dto: UpdateCoursDto): Promise<Cours> {
    const cours = await this.findOne(id);
    if (dto.code && dto.code !== cours.code) {
      await this.assertCodeFree(dto.code);
    }
    Object.assign(cours, dto);
    return this.repo.save(cours);
  }

  async remove(id: number): Promise<void> {
    const cours = await this.findOne(id);
    await this.repo.remove(cours);
  }

  private async assertCodeFree(code: string) {
    if (await this.repo.existsBy({ code })) {
      throw new ConflictException(`Le code ${code} est déjà utilisé`);
    }
  }
}
