import { Injectable } from '@nestjs/common';

@Injectable()
export class PublicService {
  getSiteInfo() {
    return {
      name: 'Medical AI Platform',
      version: '1.0.0',
      description: 'Plateforme de gestion médicale avec IA'
    };
  }
}