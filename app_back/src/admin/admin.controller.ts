import { Controller, Post, Get, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Post('codes/license')
  async generateLicenseCode() {
    return this.adminService.generateVerificationCode('LICENSE');
  }

  @Post('codes/clinic')
  async generateClinicCode() {
    return this.adminService.generateVerificationCode('CLINIC');
  }

  @Get('codes')
  async getAllCodes() {
    return this.adminService.getAllCodes();
  }

  @Delete('codes/:id')
  async deleteCode(@Param('id') id: string) {
    return this.adminService.deleteCode(id);
  }

  @Get('doctors')
  async getDoctors() {
    return this.adminService.getAllDoctors();
  }

  @Get('secretaries')
  async getSecretaries() {
    return this.adminService.getAllSecretaries();
  }

  @Get('patients')
  async getPatients() {
    return this.adminService.getAllPatients();
  }

  @Post('patients/:id/activate')
  async activatePatient(@Param('id') id: string) {
    return this.adminService.activatePatient(id);
  }

  @Delete('doctors/:id')
async deleteDoctor(@Param('id') id: string) {
  return this.adminService.deleteDoctor(id);
}
@Delete('secretaries/:id')
async deleteSecretary(@Param('id') id: string) {
  return this.adminService.deleteSecretary(id);
}

@Delete('patients/:id')
async deletePatient(@Param('id') id: string) {
  return this.adminService.deletePatient(id);
}
}