import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CoursEtudiant } from '../../cours-etudiant/entities/cours-etudiant.entity';

@Entity('cours')
export class Cours {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column()
  titre: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'int', default: 3 })
  credits: number;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => CoursEtudiant, (ce) => ce.cours)
  inscriptions: CoursEtudiant[];
}
