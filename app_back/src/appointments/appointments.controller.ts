import { Controller, Get, Post, Body, Patch, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('appointments')
@ApiBearerAuth()
@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @Roles(Role.PATIENT, Role.SECRETARY)
  @ApiOperation({ summary: 'Créer une demande de rendez-vous' })
  @ApiBody({ type: CreateAppointmentDto })
  @ApiResponse({ status: 201, description: 'Rendez-vous créé avec succès' })
  create(@Body() dto: CreateAppointmentDto, @Request() req) {
    return this.appointmentsService.create(dto, req.user.userId, req.user.role);
  }

  @Get()
  @Roles(Role.PATIENT, Role.DOCTOR, Role.SECRETARY)
  @ApiOperation({ summary: 'Liste des rendez-vous de l\'utilisateur connecté' })
  @ApiResponse({ status: 200, description: 'Liste récupérée' })
  findAll(@Request() req) {
    return this.appointmentsService.findAllForUser(req.user.userId, req.user.role);
  }

  @Get(':id')
  @Roles(Role.PATIENT, Role.DOCTOR, Role.SECRETARY)
  @ApiOperation({ summary: 'Obtenir les détails d\'un rendez-vous' })
  @ApiParam({ name: 'id', description: 'ID du rendez-vous' })
  @ApiResponse({ status: 200, description: 'Rendez-vous trouvé' })
  @ApiResponse({ status: 404, description: 'Rendez-vous non trouvé' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.appointmentsService.findOne(id, req.user.userId, req.user.role);
  }

  @Patch(':id')
  @Roles(Role.PATIENT, Role.SECRETARY)
  @ApiOperation({ summary: 'Modifier un rendez-vous existant' })
  @ApiParam({ name: 'id', description: 'ID du rendez-vous' })
  @ApiBody({ type: UpdateAppointmentDto })
  @ApiResponse({ status: 200, description: 'Rendez-vous modifié avec succès' })
  updateAppointment(
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentDto,
    @Request() req,
  ) {
    return this.appointmentsService.updateAppointment(id, dto, req.user.userId, req.user.role);
  }

  @Patch(':id/status')
  @Roles(Role.PATIENT, Role.DOCTOR, Role.SECRETARY)
  @ApiOperation({ summary: 'Mettre à jour le statut d\'un rendez-vous' })
  @ApiParam({ name: 'id', description: 'ID du rendez-vous' })
  @ApiBody({ type: UpdateAppointmentStatusDto })
  @ApiResponse({ status: 200, description: 'Statut mis à jour' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentStatusDto,
    @Request() req,
  ) {
    return this.appointmentsService.updateStatus(id, dto, req.user.userId, req.user.role);
  }

  @Patch(':id/cancel')
  @Roles(Role.PATIENT, Role.SECRETARY)
  @ApiOperation({ summary: 'Annuler un rendez-vous' })
  @ApiParam({ name: 'id', description: 'ID du rendez-vous' })
  @ApiResponse({ status: 200, description: 'Rendez-vous annulé' })
  cancel(@Param('id') id: string, @Request() req) {
    return this.appointmentsService.cancel(id, req.user.userId, req.user.role);
  }

  @Delete(':id')
  @Roles(Role.SECRETARY)
  @ApiOperation({ summary: 'Supprimer définitivement un rendez-vous (secrétaire uniquement)' })
  @ApiParam({ name: 'id', description: 'ID du rendez-vous' })
  @ApiResponse({ status: 200, description: 'Rendez-vous supprimé' })
  remove(@Param('id') id: string, @Request() req) {
    return this.appointmentsService.remove(id, req.user.userId, req.user.role);
  }
}