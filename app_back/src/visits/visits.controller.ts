import { Controller, Get, Post, Body, Patch, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody, ApiParam } from '@nestjs/swagger';
import { VisitsService } from './visits.service';
import { CreateVisitDto } from './dto/create-visit.dto';
import { UpdateVisitDto } from './dto/update-visit.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('visits')
@ApiBearerAuth()
@Controller('visits')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VisitsController {
  constructor(private readonly visitsService: VisitsService) {}

  @Post()
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Créer une visite médicale' })
  @ApiBody({ type: CreateVisitDto })
  @ApiResponse({ status: 201, description: 'Visite créée avec succès' })
  create(@Body() dto: CreateVisitDto, @Request() req) {
    return this.visitsService.create(dto, req.user.userId, req.user.role);
  }

  @Get()
  @Roles(Role.PATIENT, Role.DOCTOR, Role.SECRETARY)
  @ApiOperation({ summary: 'Liste des visites accessibles à l\'utilisateur connecté' })
  @ApiResponse({ status: 200, description: 'Liste récupérée' })
  findAll(@Request() req) {
    return this.visitsService.findAllForUser(req.user.userId, req.user.role);
  }

  @Get(':id')
  @Roles(Role.PATIENT, Role.DOCTOR, Role.SECRETARY)
  @ApiOperation({ summary: 'Obtenir les détails d\'une visite' })
  @ApiParam({ name: 'id', description: 'ID de la visite' })
  @ApiResponse({ status: 200, description: 'Visite trouvée' })
  @ApiResponse({ status: 404, description: 'Visite non trouvée' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.visitsService.findOne(id, req.user.userId, req.user.role);
  }

  @Patch(':id')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Modifier une visite' })
  @ApiParam({ name: 'id', description: 'ID de la visite' })
  @ApiBody({ type: UpdateVisitDto })
  @ApiResponse({ status: 200, description: 'Visite modifiée' })
  update(@Param('id') id: string, @Body() dto: UpdateVisitDto, @Request() req) {
    return this.visitsService.update(id, dto, req.user.userId, req.user.role);
  }

  @Delete(':id')
  @Roles(Role.SECRETARY)
  @ApiOperation({ summary: 'Supprimer une visite (secrétaire uniquement)' })
  @ApiParam({ name: 'id', description: 'ID de la visite' })
  @ApiResponse({ status: 200, description: 'Visite supprimée' })
  remove(@Param('id') id: string, @Request() req) {
    return this.visitsService.remove(id, req.user.userId, req.user.role);
  }
}