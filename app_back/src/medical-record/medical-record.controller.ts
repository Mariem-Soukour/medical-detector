// src/medical-record/medical-record.controller.ts
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiConsumes,
} from '@nestjs/swagger';
import { MedicalRecordService } from './medical-record.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CreateDiseaseDto } from './dto/create-disease.dto';
import { CreateMedicalImageDto } from './dto/create-medical-image.dto';
import { CreateAnalysisDto } from './dto/create-analysis.dto';
import { CreateNoteDto } from './dto/create-note.dto';
import { CreateSurgicalHistoryDto } from './dto/create-surgical-history.dto';
import { UpdateMedicalRecordGeneralDto } from './dto/update-medical-record-general.dto';

// Configuration de stockage pour Multer
const storage = diskStorage({
  destination: './uploads/analyses',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
  },
});

@ApiTags('medical-record')
@ApiBearerAuth()
@Controller('medical-record')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MedicalRecordController {
  constructor(private readonly medicalRecordService: MedicalRecordService) {}

  @Get(':patientId')
  @Roles(Role.PATIENT, Role.DOCTOR)
  @ApiOperation({ summary: 'Consulter le dossier médical complet d\'un patient' })
  @ApiParam({ name: 'patientId', description: 'ID du patient' })
  @ApiResponse({ status: 200, description: 'Dossier médical récupéré' })
  getFullRecord(@Param('patientId') patientId: string, @Request() req) {
    return this.medicalRecordService.getFullRecord(patientId, req.user.userId, req.user.role);
  }

  @Patch(':patientId/general')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Mettre à jour les informations générales du dossier médical' })
  updateGeneralInfo(
    @Param('patientId') patientId: string,
    @Body() dto: UpdateMedicalRecordGeneralDto,
    @Request() req,
  ) {
    return this.medicalRecordService.updateGeneralInfo(patientId, dto, req.user.userId, req.user.role);
  }

  // Maladies
  @Post(':patientId/diseases')
  @Roles(Role.DOCTOR)
  addDisease(
    @Param('patientId') patientId: string,
    @Body() dto: CreateDiseaseDto,
    @Request() req,
  ) {
    return this.medicalRecordService.addDisease(patientId, dto, req.user.userId, req.user.role);
  }

  @Patch('diseases/:id')
  @Roles(Role.DOCTOR)
  updateDisease(@Param('id') id: string, @Body() dto: any, @Request() req) {
    return this.medicalRecordService.updateDisease(id, dto, req.user.userId, req.user.role);
  }

  @Delete('diseases/:id')
  @Roles(Role.DOCTOR)
  deleteDisease(@Param('id') id: string, @Request() req) {
    return this.medicalRecordService.deleteDisease(id, req.user.userId, req.user.role);
  }

  // Images médicales
  @Post(':patientId/images')
  @Roles(Role.DOCTOR, Role.PATIENT)
  addMedicalImage(
    @Param('patientId') patientId: string,
    @Body() dto: CreateMedicalImageDto,
    @Request() req,
  ) {
    return this.medicalRecordService.addMedicalImage(patientId, dto, req.user.userId, req.user.role);
  }

  @Delete('images/:id')
  @Roles(Role.DOCTOR)
  deleteMedicalImage(@Param('id') id: string, @Request() req) {
    return this.medicalRecordService.deleteMedicalImage(id, req.user.userId, req.user.role);
  }

  // ✅ Analyses avec upload de fichier - CORRIGÉ
  @Post(':patientId/analyses')
  @Roles(Role.DOCTOR)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage }))
  async addAnalysis(
    @Param('patientId') patientId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: CreateAnalysisDto,
    @Request() req,
  ) {
    // Passer le fichier directement au service (pas la chaîne)
    return this.medicalRecordService.addAnalysis(patientId, dto, req.user.userId, req.user.role, file);
  }

  // ✅ Mise à jour d'une analyse (sans modification de fichier)
  @Patch('analyses/:id')
  @Roles(Role.DOCTOR)
  async updateAnalysis(
    @Param('id') id: string,
    @Body() dto: any,
    @Request() req,
  ) {
    return this.medicalRecordService.updateAnalysis(id, dto, req.user.userId, req.user.role);
  }

  @Delete('analyses/:id')
  @Roles(Role.DOCTOR)
  deleteAnalysis(@Param('id') id: string, @Request() req) {
    return this.medicalRecordService.deleteAnalysis(id, req.user.userId, req.user.role);
  }

  // Notes médicales
  @Post(':patientId/notes')
  @Roles(Role.DOCTOR)
  addNote(
    @Param('patientId') patientId: string,
    @Body() dto: CreateNoteDto,
    @Request() req,
  ) {
    return this.medicalRecordService.addNote(patientId, dto, req.user.userId, req.user.role);
  }

  @Delete('notes/:id')
  @Roles(Role.DOCTOR)
  deleteNote(@Param('id') id: string, @Request() req) {
    return this.medicalRecordService.deleteNote(id, req.user.userId, req.user.role);
  }

  // Antécédents chirurgicaux
  @Post(':patientId/surgical-histories')
  @Roles(Role.DOCTOR)
  addSurgicalHistory(
    @Param('patientId') patientId: string,
    @Body() dto: CreateSurgicalHistoryDto,
    @Request() req,
  ) {
    return this.medicalRecordService.addSurgicalHistory(patientId, dto, req.user.userId, req.user.role);
  }

  @Patch('surgical-histories/:id')
  @Roles(Role.DOCTOR)
  updateSurgicalHistory(@Param('id') id: string, @Body() dto: any, @Request() req) {
    return this.medicalRecordService.updateSurgicalHistory(id, dto, req.user.userId, req.user.role);
  }

  @Delete('surgical-histories/:id')
  @Roles(Role.DOCTOR)
  deleteSurgicalHistory(@Param('id') id: string, @Request() req) {
    return this.medicalRecordService.deleteSurgicalHistory(id, req.user.userId, req.user.role);
  }
}