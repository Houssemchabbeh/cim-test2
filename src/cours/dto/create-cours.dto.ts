import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateCoursDto {
  @ApiProperty({ example: 'INF101' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Introduction à NestJS' })
  @IsString()
  @IsNotEmpty()
  titre: string;

  @ApiPropertyOptional({ example: 'Bases du framework NestJS et de TypeORM' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 3, default: 3 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(30)
  credits?: number;
}
