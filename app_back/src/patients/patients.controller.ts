import { Controller, Get, Patch, Post, Body, UseGuards, Req, Param } from '@nestjs/common';
import type { Request } from 'express';
import { PatientsService } from './patients.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { CancelAppointmentDto } from './dto/cancel-appointment.dto';
import { ChatMessageDto } from './dto/chat-message.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('patients')
@ApiBearerAuth()
@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.PATIENT)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  private getUserId(req: Request): string { return (req.user as any).userId; }

  @Get('my-doctors')
  getMyDoctors(@Req() req: Request) {
    return this.patientsService.getMyDoctors(this.getUserId(req));
  }

  @Get('profile')
  getProfile(@Req() req: Request) { return this.patientsService.getProfile(this.getUserId(req)); }

  @Patch('profile')
  updateProfile(@Req() req: Request, @Body() dto: UpdateProfileDto) { return this.patientsService.updateProfile(this.getUserId(req), dto); }

  @Post('profile/change-password')
  changePassword(@Req() req: Request, @Body() dto: ChangePasswordDto) { return this.patientsService.changePassword(this.getUserId(req), dto); }

  @Get('appointments')
  getAppointments(@Req() req: Request) { return this.patientsService.getAppointments(this.getUserId(req)); }

  @Post('appointments')
  createAppointment(@Req() req: Request, @Body() dto: CreateAppointmentDto) { return this.patientsService.createAppointment(this.getUserId(req), dto); }

  @Patch('appointments/:id')
  updateAppointment(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: CreateAppointmentDto
  ) {
    return this.patientsService.updateAppointment(this.getUserId(req), id, dto);
  }

  @Post('appointments/cancel')
  cancelAppointment(@Req() req: Request, @Body() dto: CancelAppointmentDto) { return this.patientsService.cancelAppointment(this.getUserId(req), dto); }

  @Get('medical-record')
  getMedicalRecord(@Req() req: Request) { return this.patientsService.getMedicalRecord(this.getUserId(req)); }

  @Get('visits')
  getVisitsHistory(@Req() req: Request) { return this.patientsService.getVisitsHistory(this.getUserId(req)); }

  @Get('treatments')
  getCurrentTreatments(@Req() req: Request) { return this.patientsService.getCurrentTreatments(this.getUserId(req)); }

  @Get('files')
  getMedicalFiles(@Req() req: Request) { return this.patientsService.getMedicalFiles(this.getUserId(req)); }

  @Get('dashboard')
  getDashboard(@Req() req: Request) { return this.patientsService.getDashboard(this.getUserId(req)); }

  @Post('chat')
  sendMessage(@Req() req: Request, @Body() dto: ChatMessageDto) { return this.patientsService.sendMessageToDoctor(this.getUserId(req), dto); }

  @Get('progression')
  async getProgression(@Req() req: Request) {
    const patient = await this.patientsService.getPatient(this.getUserId(req));
    return this.patientsService.getProgressionData(patient.id);
  }
}