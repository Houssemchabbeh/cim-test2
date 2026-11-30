import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Etudiant } from './entities/etudiant.entity';
import { CreateEtudiantDto } from './dto/create-etudiant.dto';
import { UpdateEtudiantDto } from './dto/update-etudiant.dto';

@Injectable()
export class EtudiantsService {
  constructor(
    @InjectRepository(Etudiant)
    private readonly repo: Repository<Etudiant>,
  ) {}

  async create(dto: CreateEtudiantDto): Promise<Etudiant> {
    await this.assertEmailFree(dto.email);
    return this.repo.save(this.repo.create(dto));
  }

  findAll(): Promise<Etudiant[]> {
    return this.repo.find({ relations: { inscriptions: { cours: true } } });
  }

  async findOne(id: number): Promise<Etudiant> {
    const etudiant = await this.repo.findOne({
      where: { id },
      relations: { inscriptions: { cours: true } },
    });
    if (!etudiant) throw new NotFoundException(`Etudiant ${id} introuvable`);
    return etudiant;
  }

  async update(id: number, dto: UpdateEtudiantDto): Promise<Etudiant> {
    const etudiant = await this.findOne(id);
    if (dto.email && dto.email !== etudiant.email) {
      await this.assertEmailFree(dto.email);
    }
    Object.assign(etudiant, dto);
    return this.repo.save(etudiant);
  }

  async remove(id: number): Promise<void> {
    const etudiant = await this.findOne(id);
    await this.repo.remove(etudiant);
  }

  private async assertEmailFree(email: string) {
    if (await this.repo.existsBy({ email })) {
      throw new ConflictException(`L'email ${email} est déjà utilisé`);
    }
  }
}
