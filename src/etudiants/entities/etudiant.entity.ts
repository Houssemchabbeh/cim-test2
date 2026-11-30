import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CoursEtudiant } from '../../cours-etudiant/entities/cours-etudiant.entity';

@Entity('etudiant')
export class Etudiant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column()
  prenom: string;

  @Column({ unique: true })
  email: string;

  @Column({ type: 'date', nullable: true })
  dateNaissance?: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => CoursEtudiant, (ce) => ce.etudiant)
  inscriptions: CoursEtudiant[];
}
