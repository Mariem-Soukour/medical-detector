import {
  Controller,
  Post,
  Get,
  UploadedFile,
  UseInterceptors,
  Body,
  Param,
  Request,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { AnalyzeImageDto } from './dto/analyze-image.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('ai')
@ApiBearerAuth()
@Controller('ai')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly prisma: PrismaService,
  ) {}

  // Vérifier que le médecin est dermatologue
  private async checkDoctorIsDermatologist(userId: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { userId },
      select: { specialty: true },
    });
    if (!doctor) {
      throw new ForbiddenException('Médecin non trouvé');
    }
    const specialty = doctor.specialty?.toLowerCase() || '';
    const isDermatologist = specialty.includes('dermato') || specialty === 'dermatologue';
    if (!isDermatologist) {
      throw new ForbiddenException(
        "L'analyse IA d'images médicales est réservée aux dermatologues. Votre spécialité actuelle ne permet pas d'accéder à cette fonctionnalité."
      );
    }
    return true;
  }

  // ===================== UPLOAD =====================
  @Post('doctor/upload')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: "Upload d'une image médicale par un médecin (réservé aux dermatologues)" })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDoctorImage(
    @UploadedFile() file: Express.Multer.File,
    @Body('patientId') patientId: string,
    @Request() req,
  ) {
    await this.checkDoctorIsDermatologist(req.user.userId);
    return this.aiService.uploadDoctorImage(file, patientId, req.user.userId);
  }

  // ===================== ANALYZE =====================
  @Post('doctor/analyze')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: "Analyser une image médicale (réservé aux dermatologues)" })
  async analyzeImage(@Body() dto: AnalyzeImageDto, @Request() req) {
    await this.checkDoctorIsDermatologist(req.user.userId);
    return this.aiService.analyzeImage(dto, req.user.userId);
  }

  // ===================== HISTORY =====================
  @Get('doctor/history/:patientId')
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: "Historique des analyses d'un patient (réservé aux dermatologues)" })
  async getAnalysisHistory(@Param('patientId') patientId: string, @Request() req) {
    await this.checkDoctorIsDermatologist(req.user.userId);
    return this.aiService.getAnalysisHistory(patientId, req.user.userId);
  }
}