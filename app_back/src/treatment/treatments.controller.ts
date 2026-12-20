import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody, ApiParam } from '@nestjs/swagger';
import { TreatmentsService } from './treatments.service';
import { CreateTreatmentDto } from './dto/create-treatment.dto';
import { UpdateTreatmentDto } from './dto/update-treatment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TreatmentAccessGuard } from './guards/treatment-access.guard';

@ApiTags('treatments')
@ApiBearerAuth()
@Controller('treatments')
@UseGuards(JwtAuthGuard, TreatmentAccessGuard)
export class TreatmentsController {
  constructor(private service: TreatmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un traitement' })
  @ApiBody({ type: CreateTreatmentDto })
  @ApiResponse({ status: 201, description: 'Traitement créé' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  create(@Body() dto: CreateTreatmentDto) {
    return this.service.create(dto);
  }

  @Get('medical-record/:medicalRecordId')
  @ApiOperation({ summary: 'Liste des traitements d\'un dossier médical' })
  @ApiParam({ name: 'medicalRecordId', description: 'ID du dossier médical' })
  @ApiResponse({ status: 200, description: 'Liste récupérée' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  findByMedicalRecord(@Param('medicalRecordId') id: string) {
    return this.service.findByMedicalRecord(id);
  }

  // ✅ NOUVEAU: Récupérer un traitement par son ID
  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un traitement par son ID' })
  @ApiParam({ name: 'id', description: 'ID du traitement' })
  @ApiResponse({ status: 200, description: 'Traitement trouvé' })
  @ApiResponse({ status: 404, description: 'Traitement non trouvé' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier un traitement' })
  @ApiParam({ name: 'id', description: 'ID du traitement' })
  @ApiBody({ type: UpdateTreatmentDto })
  @ApiResponse({ status: 200, description: 'Traitement modifié' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Traitement non trouvé' })
  update(@Param('id') id: string, @Body() dto: UpdateTreatmentDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un traitement' })
  @ApiParam({ name: 'id', description: 'ID du traitement' })
  @ApiResponse({ status: 200, description: 'Traitement supprimé' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}