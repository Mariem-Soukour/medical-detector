import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
  Request,
  HttpCode,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { SecretariesService } from './secretaries.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { AppointmentResponseDto } from './dto/appointment-response.dto';
import { SearchPatientDto } from './dto/search-patient.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('secretaries')
@ApiBearerAuth()
@Controller('secretaries')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SECRETARY)
export class SecretariesController {
  constructor(private readonly secretariesService: SecretariesService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Tableau de bord de la secrétaire' })
  @ApiResponse({ status: 200, description: 'Statistiques récupérées' })
  getDashboard(@Request() req) {
    return this.secretariesService.getDashboard(req.user.userId);
  }

  @Post('patients')
  @ApiOperation({ summary: 'Créer un nouveau patient' })
  @ApiBody({ type: CreatePatientDto })
  @ApiResponse({ status: 201, description: 'Patient créé avec succès' })
  createPatient(@Body() dto: CreatePatientDto, @Request() req) {
    return this.secretariesService.createPatient(dto, req.user.userId);
  }

  @Get('patients')
  @ApiOperation({ summary: 'Liste de tous les patients assignés (actifs)' })
  @ApiResponse({ status: 200, description: 'Liste récupérée' })
  getAllPatients(@Request() req) {
    return this.secretariesService.getAllPatients(req.user.userId);
  }

  @Get('patients/search')
  @HttpCode(200)
  @ApiOperation({ summary: 'Rechercher des patients' })
  @ApiQuery({ name: 'firstName', required: false })
  @ApiQuery({ name: 'lastName', required: false })
  @ApiQuery({ name: 'phone', required: false })
  @ApiResponse({ status: 200, description: 'Liste des patients correspondants' })
  searchPatients(
    @Query('firstName') firstName?: string,
    @Query('lastName') lastName?: string,
    @Query('phone') phone?: string,
    @Request() req?,
  ) {
    const criteria: SearchPatientDto = { firstName, lastName, phone };
    return this.secretariesService.searchPatients(criteria, req.user.userId);
  }

  @Get('patients/unassigned')
  @ApiOperation({ summary: 'Patients en attente d\'assignation (non actifs)' })
  @ApiResponse({ status: 200, description: 'Liste des patients non assignés' })
  getUnassignedPatients(@Request() req) {
    return this.secretariesService.getUnassignedPatients(req.user.userId);
  }

  @Patch('patients/:id/assign')
  @ApiOperation({ summary: 'Assigner un patient (le rendre actif)' })
  @ApiParam({ name: 'id', description: 'ID du patient' })
  @ApiResponse({ status: 200, description: 'Patient assigné avec succès' })
  async assignPatient(@Param('id') id: string, @Request() req) {
    return this.secretariesService.assignPatient(id, req.user.userId);
  }

  @Get('doctors')
  @ApiOperation({ summary: 'Liste des médecins (uniquement le vôtre)' })
  @ApiResponse({ status: 200, description: 'Liste des médecins récupérée' })
  getAllDoctors(@Request() req) {
    return this.secretariesService.getAllDoctors(req.user.userId);
  }

  @Get('patients/:id')
  @ApiOperation({ summary: 'Obtenir les détails d\'un patient' })
  @ApiParam({ name: 'id', description: 'ID du patient' })
  @ApiResponse({ status: 200, description: 'Patient trouvé' })
  getPatient(@Param('id') id: string, @Request() req) {
    return this.secretariesService.getPatientById(id, req.user.userId);
  }

  @Patch('patients/:id')
  @ApiOperation({ summary: 'Modifier un patient' })
  @ApiParam({ name: 'id', description: 'ID du patient' })
  @ApiBody({ type: UpdatePatientDto })
  @ApiResponse({ status: 200, description: 'Patient modifié' })
  updatePatient(@Param('id') id: string, @Body() dto: UpdatePatientDto, @Request() req) {
    return this.secretariesService.updatePatient(id, dto, req.user.userId);
  }

  @Delete('patients/:id')
  @ApiOperation({ summary: 'Supprimer un patient' })
  @ApiParam({ name: 'id', description: 'ID du patient' })
  @ApiResponse({ status: 200, description: 'Patient supprimé' })
  deletePatient(@Param('id') id: string, @Request() req) {
    return this.secretariesService.deletePatient(id, req.user.userId);
  }

  @Post('appointments')
  @ApiOperation({ summary: 'Créer un rendez-vous' })
  @ApiBody({ type: CreateAppointmentDto })
  @ApiResponse({ status: 201, description: 'Rendez-vous créé' })
  createAppointment(@Body() dto: CreateAppointmentDto, @Request() req) {
    return this.secretariesService.createAppointment(dto, req.user.userId);
  }

  @Post('appointments/:id/respond')
  @ApiOperation({ summary: 'Répondre à une demande de rendez-vous' })
  @ApiParam({ name: 'id', description: 'ID du rendez-vous' })
  @ApiBody({ type: AppointmentResponseDto })
  @ApiResponse({ status: 200, description: 'Statut mis à jour' })
  respondToAppointment(
    @Param('id') id: string,
    @Body() response: AppointmentResponseDto,
    @Request() req,
  ) {
    return this.secretariesService.respondToAppointmentRequest(id, response, req.user.userId);
  }

  @Get('appointments')
  @ApiOperation({ summary: 'Liste de tous les rendez-vous (de votre médecin)' })
  @ApiResponse({ status: 200, description: 'Liste récupérée' })
  getAllAppointments(@Request() req) {
    return this.secretariesService.getAllAppointments(req.user.userId);
  }

  @Get('appointments/today')
  @ApiOperation({ summary: 'Rendez-vous du jour (de votre médecin)' })
  @ApiResponse({ status: 200, description: 'Liste des rendez-vous du jour' })
  getTodayAppointments(@Request() req) {
    return this.secretariesService.getTodayAppointments(req.user.userId);
  }

  @Get('appointments/patient/:patientId')
  @ApiOperation({ summary: 'Rendez-vous d\'un patient spécifique (de votre médecin)' })
  @ApiParam({ name: 'patientId', description: 'ID du patient' })
  @ApiResponse({ status: 200, description: 'Liste récupérée' })
  getAppointmentsByPatient(@Param('patientId') patientId: string, @Request() req) {
    return this.secretariesService.getAppointmentsByPatient(patientId, req.user.userId);
  }

  @Get('appointments/doctor/:doctorId')
  @ApiOperation({ summary: 'Rendez-vous d\'un médecin spécifique (uniquement le vôtre)' })
  @ApiParam({ name: 'doctorId', description: 'ID du médecin' })
  @ApiResponse({ status: 200, description: 'Liste récupérée' })
  getAppointmentsByDoctor(@Param('doctorId') doctorId: string, @Request() req) {
    return this.secretariesService.getAppointmentsByDoctor(doctorId, req.user.userId);
  }

  @Patch('appointments/:id')
  @ApiOperation({ summary: 'Modifier un rendez-vous' })
  @ApiParam({ name: 'id', description: 'ID du rendez-vous' })
  @ApiBody({ type: UpdateAppointmentDto })
  @ApiResponse({ status: 200, description: 'Rendez-vous modifié' })
  updateAppointment(@Param('id') id: string, @Body() dto: UpdateAppointmentDto, @Request() req) {
    return this.secretariesService.updateAppointment(id, dto, req.user.userId);
  }

  @Delete('appointments/:id')
  @ApiOperation({ summary: 'Supprimer définitivement un rendez-vous' })
  @ApiParam({ name: 'id', description: 'ID du rendez-vous' })
  @ApiResponse({ status: 200, description: 'Rendez-vous supprimé' })
  deleteAppointment(@Param('id') id: string, @Request() req) {
    return this.secretariesService.deleteAppointment(id, req.user.userId);
  }
}