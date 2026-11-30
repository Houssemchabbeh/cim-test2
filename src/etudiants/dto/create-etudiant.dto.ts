import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateEtudiantDto {
  @ApiProperty({ example: 'Ben Ali' })
  @IsString()
  @IsNotEmpty()
  nom: string;

  @ApiProperty({ example: 'Houssem' })
  @IsString()
  @IsNotEmpty()
  prenom: string;

  @ApiProperty({ example: 'houssem@example.com' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '2000-05-17' })
  @IsOptional()
  @IsDateString()
  dateNaissance?: string;
}
