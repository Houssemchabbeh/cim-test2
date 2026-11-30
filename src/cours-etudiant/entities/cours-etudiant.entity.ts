import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Etudiant } from '../../etudiants/entities/etudiant.entity';
import { Cours } from '../../cours/entities/cours.entity';

/**
 * Table de jointure "transformée" : une relation many-to-many entre
 * Etudiant et Cours, matérialisée par une entité à part entière
 * (avec ses propres colonnes : note, dateInscription...).
 */
@Entity('cours_etudiant')
@Unique(['etudiantId', 'coursId'])
export class CoursEtudiant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  etudiantId: number;

  @Column()
  coursId: number;

  @ManyToOne(() => Etudiant, (e) => e.inscriptions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'etudiantId' })
  etudiant: Etudiant;

  @ManyToOne(() => Cours, (c) => c.inscriptions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'coursId' })
  cours: Cours;

  @Column({ type: 'float', nullable: true })
  note?: number;

  @CreateDateColumn()
  dateInscription: Date;
}
