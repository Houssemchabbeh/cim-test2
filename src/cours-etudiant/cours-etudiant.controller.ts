import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CoursEtudiantService } from './cours-etudiant.service';
import { CreateCoursEtudiantDto } from './dto/create-cours-etudiant.dto';
import { UpdateCoursEtudiantDto } from './dto/update-cours-etudiant.dto';

@ApiTags('cours-etudiant')
@Controller('cours-etudiant')
export class CoursEtudiantController {
  constructor(private readonly service: CoursEtudiantService) {}

  @Post()
  @ApiOperation({ summary: 'Inscrire un étudiant à un cours' })
  create(@Body() dto: CreateCoursEtudiantDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister les inscriptions' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une inscription' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier une inscription (ex. la note)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCoursEtudiantDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Supprimer une inscription' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
