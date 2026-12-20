import { Controller, Get, Render } from '@nestjs/common';

@Controller('/')
export class PublicController {
  @Get()
  @Render('index')
  home() {
    return {
      title: 'Medical AI Platform',
      description: 'Plateforme de gestion médicale avec intelligence artificielle',
      features: [
        { title: 'Espace Patient', description: 'Gérez vos rendez-vous, consultez votre dossier médical et vos traitements' },
        { title: 'Espace Médecin', description: 'Suivez vos patients, gérez les consultations et utilisez l\'IA pour analyser les images médicales' },
        { title: 'Espace Secrétaire', description: 'Gérez les patients et les rendez-vous de la clinique' },
      ],
      stats: { patients: '1000+', doctors: '50+', appointments: '5000+' }
    };
  }

  @Get('about')
  @Render('about')
  about() {
    return {
      title: 'À propos',
      description: 'Medical AI Platform est une solution innovante pour la gestion médicale',
      mission: 'Notre mission est de faciliter la gestion médicale grâce à l\'intelligence artificielle.',
      technologies: ['NestJS', 'Prisma', 'PostgreSQL', 'TensorFlow', 'OpenAI']
    };
  }

  @Get('contact')
  @Render('contact')
  contact() {
    return {
      title: 'Contactez-nous',
      email: 'contact@medicalai.com',
      phone: '+216 12 345 678',
      address: 'Tunis, Tunisie'
    };
  }
}