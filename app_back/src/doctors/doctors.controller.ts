import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
  UploadedFile,
  UseInterceptors,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody, ApiParam, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { DoctorsService } from './doctors.service';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { UploadAnalysisDto } from './dto/upload-analysis.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { MedicalRecordService } from '../medical-record/medical-record.service';
import { TreatmentsService } from '../treatment/treatments.service';
import { CreateTreatmentDto } from '../treatment/dto/create-treatment.dto';
import { UpdateTreatmentDto } from '../treatment/dto/update-treatment.dto';

@ApiTags('doctors')
@ApiBearerAuth()
@Controller('doctors')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DoctorsController {
  constructor(
    private readonly doctorsService: DoctorsService,
    private readonly medicalRecordService: MedicalRecordService,
    private readonly treatmentsService: TreatmentsService,
  ) {}

  @Get('me')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Obtenir le profil du médecin connecté' })
  findMe(@Request() req) {
    return this.doctorsService.findMe(req.user.userId);
  }

  @Patch('me')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Mettre à jour le profil du médecin' })
  updateMe(@Request() req, @Body() dto: UpdateDoctorDto) {
    return this.doctorsService.updateMe(req.user.userId, dto);
  }

  @Get('dashboard')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Tableau de bord du médecin' })
  getDashboard(@Request() req) {
    return this.doctorsService.getDashboard(req.user.userId);
  }

  @Get('patients')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Liste des patients du médecin' })
  @ApiQuery({ name: 'search', required: false })
  async getPatients(@Request() req, @Query('search') search?: string) {
    return this.doctorsService.getPatients(req.user.userId, search);
  }

  @Get('patient/:patientId')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Obtenir les informations d\'un patient' })
  getPatientInfo(@Param('patientId') patientId: string, @Request() req) {
    return this.doctorsService.getPatientInfo(patientId, req.user.userId);
  }

  @Get('patient/:patientId/medical-record')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Consulter le dossier médical d\'un patient' })
  getMedicalRecord(@Param('patientId') patientId: string, @Request() req) {
    return this.doctorsService.getMedicalRecord(patientId, req.user.userId);
  }

  @Patch('patient/:patientId/medical-record')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Mettre à jour le dossier médical d\'un patient' })
  updateMedicalRecord(
    @Param('patientId') patientId: string,
    @Body() data: any,
    @Request() req,
  ) {
    return this.doctorsService.updateMedicalRecord(patientId, data, req.user.userId);
  }

  @Patch('patient/:patientId/visibility/:type/:entityId')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Modifier la visibilité d\'une entité médicale' })
  async updateVisibility(
    @Param('patientId') patientId: string,
    @Param('type') type: string,
    @Param('entityId') entityId: string,
    @Body() body: { isVisible: boolean },
    @Request() req,
  ) {
    return this.doctorsService.updateVisibility(
      patientId,
      type as any,
      entityId,
      body.isVisible,
      req.user.userId,
    );
  }

  @Post('patient/:patientId/visit')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Créer une visite médicale' })
  createVisit(
    @Param('patientId') patientId: string,
    @Body() visitData: any,
    @Request() req,
  ) {
    return this.doctorsService.createVisit(patientId, visitData, req.user.userId);
  }

  @Patch('visit/:visitId')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Modifier une visite' })
  updateVisit(
    @Param('visitId') visitId: string,
    @Body() visitData: any,
    @Request() req,
  ) {
    return this.doctorsService.updateVisit(visitId, visitData, req.user.userId);
  }

  @Delete('visit/:visitId')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Supprimer une visite' })
  deleteVisit(@Param('visitId') visitId: string, @Request() req) {
    return this.doctorsService.deleteVisit(visitId, req.user.userId);
  }

  @Post('prescription')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Créer une prescription' })
  createPrescription(@Body() dto: CreatePrescriptionDto, @Request() req) {
    return this.doctorsService.createPrescription(dto, req.user.userId);
  }

  @Post('analysis/upload')
  @Roles(Role.DOCTOR)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  uploadAnalysis(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadAnalysisDto,
    @Request() req,
  ) {
    return this.doctorsService.uploadAnalysis(file, dto, req.user.userId);
  }

  @Get('patient/:patientId/history')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Historique médical du patient' })
  getPatientHistory(@Param('patientId') patientId: string, @Request() req) {
    return this.doctorsService.getPatientHistory(patientId, req.user.userId);
  }

  @Get('patient/:patientId/ai-predictions')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Prédictions IA pour un patient' })
  getAiPredictions(@Param('patientId') patientId: string, @Request() req) {
    return this.doctorsService.getAiPredictions(patientId, req.user.userId);
  }

  @Get('patient/:patientId/progression')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Progression de la maladie' })
  @ApiQuery({ name: 'disease', required: true })
  getDiseaseProgression(
    @Param('patientId') patientId: string,
    @Query('disease') diseaseName: string,
    @Request() req,
  ) {
    return this.doctorsService.getDiseaseProgression(patientId, diseaseName, req.user.userId);
  }

  @Post('patient/:patientId/treatment')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Ajouter un traitement' })
  async addTreatment(
    @Param('patientId') patientId: string,
    @Body() dto: CreateTreatmentDto,
  ) {
    const medicalRecordId = await this.medicalRecordService.getMedicalRecordIdByPatientId(patientId);
    const treatmentDto = { ...dto, medicalRecordId };
    return this.treatmentsService.create(treatmentDto);
  }

  @Patch('treatment/:treatmentId')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Modifier un traitement' })
  async updateTreatment(
    @Param('treatmentId') treatmentId: string,
    @Body() dto: UpdateTreatmentDto,
  ) {
    return this.treatmentsService.update(treatmentId, dto);
  }

  @Delete('treatment/:treatmentId')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Supprimer un traitement' })
  async deleteTreatment(@Param('treatmentId') treatmentId: string) {
    return this.treatmentsService.remove(treatmentId);
  }

  // ✅ NOUVEAUX ENDPOINTS POUR DIAGNOSTICS IA
  @Post('patient/:patientId/ai-diagnosis/:predictionId/add-to-record')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Ajouter un diagnostic IA au dossier médical' })
  async addAIDiagnosisToMedicalRecord(
    @Param('patientId') patientId: string,
    @Param('predictionId') predictionId: string,
    @Request() req,
  ) {
    return this.doctorsService.addAIDiagnosisToMedicalRecord(patientId, predictionId, req.user.userId);
  }

  @Get('patient/:patientId/ai-diagnoses')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Récupérer tous les diagnostics IA d\'un patient' })
  async getAIDiagnoses(
    @Param('patientId') patientId: string,
    @Request() req,
  ) {
    return this.doctorsService.getAIDiagnoses(patientId, req.user.userId);
  }
}