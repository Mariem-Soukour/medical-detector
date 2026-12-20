import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('doctors')
@Controller('doctors')
export class PublicDoctorsController {
  constructor(private prisma: PrismaService) {}

  @Get('list')
  @ApiOperation({ summary: 'Liste publique des médecins (sans authentification)' })
  async getDoctorsList() {
    const doctors = await this.prisma.doctor.findMany({
      include: {
        user: { include: { profile: true } },
      },
    });
    return doctors.map(d => ({
      id: d.id,
      name: `Dr. ${d.user.profile?.firstName} ${d.user.profile?.lastName}`,
      specialty: d.specialty || 'Médecin généraliste',
    }));
  }
}