import { Controller, Get, Query, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  // ==================== ROUTES PUBLIQUES (sans authentification) ====================
  @Get('public-stats')
  @ApiOperation({ summary: 'Statistiques globales (publiques)' })
  @ApiResponse({ status: 200, description: 'Statistiques récupérées' })
  async getPublicStats() {
    return this.dashboardService.getPublicStats();
  }

  @Get('public-trend')
  @ApiOperation({ summary: 'Tendance des consultations (7 jours)' })
  @ApiResponse({ status: 200, description: 'Données de tendance' })
  async getPublicTrend() {
    return this.dashboardService.getPublicTrend();
  }

  @Get('public-status')
  @ApiOperation({ summary: 'Répartition des statuts des rendez-vous' })
  @ApiResponse({ status: 200, description: 'Données de statut' })
  async getPublicStatus() {
    return this.dashboardService.getPublicStatus();
  }

  // ==================== ROUTES PROTÉGÉES (authentification requise) ====================
  @Get('patient')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PATIENT)
  @ApiOperation({ summary: 'Tableau de bord du patient' })
  @ApiResponse({ status: 200, description: 'Statistiques du patient' })
  async getPatientDashboard(@Request() req) {
    return this.dashboardService.getPatientDashboard(req.user.userId);
  }

  @Get('secretary')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SECRETARY)
  @ApiOperation({ summary: 'Tableau de bord de la secrétaire' })
  @ApiResponse({ status: 200, description: 'Statistiques générales' })
  async getSecretaryDashboard() {
    return this.dashboardService.getSecretaryDashboard();
  }

  @Get('doctor')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Tableau de bord du médecin' })
  @ApiResponse({ status: 200, description: 'Statistiques du médecin' })
  async getDoctorDashboard(@Request() req) {
    return this.dashboardService.getDoctorDashboard(req.user.userId);
  }

  @Get('secretary/search')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SECRETARY)
  @ApiOperation({ summary: 'Recherche rapide de patients (secrétaire)' })
  @ApiQuery({ name: 'q', description: 'Terme de recherche (nom, téléphone)' })
  @ApiResponse({ status: 200, description: 'Liste des patients correspondants' })
  async searchPatients(@Query('q') query: string) {
    if (!query) return [];
    return this.dashboardService.searchPatients(query);
  }

  @Get('secretary/patient/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SECRETARY)
  @ApiOperation({ summary: 'Détails d\'un patient pour la secrétaire' })
  @ApiParam({ name: 'id', description: 'ID du patient' })
  @ApiResponse({ status: 200, description: 'Détails du patient' })
  async getPatientDetails(@Param('id') id: string) {
    return this.dashboardService.getPatientDetailsForSecretary(id);
  }
}