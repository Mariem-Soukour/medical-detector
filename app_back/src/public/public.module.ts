import { Module } from '@nestjs/common';
import { PublicController } from './public.controller';
import { PublicService } from './public.service';
import { PublicDoctorsController } from '../doctors/public-doctors.controller';

@Module({
  controllers: [PublicController, PublicDoctorsController],
  providers: [PublicService],
  exports: [PublicService],
})
export class PublicModule {}