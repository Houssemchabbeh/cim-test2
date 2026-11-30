import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class CreateCoursEtudiantDto {
  @ApiProperty({ example: 1, description: "Id de l'étudiant" })
  @IsInt()
  etudiantId: number;

  @ApiProperty({ example: 1, description: 'Id du cours' })
  @IsInt()
  coursId: number;

  @ApiPropertyOptional({ example: 15.5, description: 'Note sur 20' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(20)
  note?: number;
}
