import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatbotService {
  private readonly logger = new Logger(ChatbotService.name);
  private readonly geminiApiKey: string;

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
    private prisma: PrismaService,
  ) {
    this.geminiApiKey = this.configService.get<string>('GOOGLE_GEMINI_API_KEY')!;
    this.logger.log(`API Gemini initialisée: ${this.geminiApiKey ? 'Clé présente' : 'Clé manquante'}`);
  }

  async processMessage(query: { message: string; userId?: string }): Promise<{ response: string }> {
    const message = query.message;
    this.logger.log(`Message reçu: ${message} | UserID: ${query.userId}`);

    // Récupérer les données du patient
    let patientContext = '';
    let patientName = '';
    let visitCount = 0;

    if (query.userId) {
      try {
        const user = await this.prisma.user.findUnique({
          where: { id: query.userId },
          include: { profile: true }
        });

        if (user?.profile) {
          patientName = `${user.profile.firstName} ${user.profile.lastName}`;
        }

        const patient = await this.prisma.patient.findUnique({
          where: { userId: query.userId },
          include: {
            medicalRecord: {
              include: {
                diseases: true,
                treatments: true,
                analyses: { take: 5, orderBy: { date: 'desc' } }
              }
            },
            appointments: {
              where: { date: { gte: new Date() }, status: { not: 'CANCELLED' } },
              take: 5,
              orderBy: { date: 'asc' }
            }
          },
        });

        if (patient && patient.medicalRecord) {
          visitCount = await this.prisma.appointment.count({
            where: { patientId: patient.id, status: 'COMPLETED' }
          });
          
          const diseases = patient.medicalRecord.diseases.map(d => d.name).join(', ') || 'aucune';
          const treatments = patient.medicalRecord.treatments.map(t => t.medication).join(', ') || 'aucun';
          const appointments = patient.appointments.map(apt => 
            `${new Date(apt.date).toLocaleDateString()} à ${new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
          ).join(', ') || 'aucun';
          
          patientContext = `
INFORMATIONS PATIENT (À UTILISER UNIQUEMENT SI LA QUESTION CONCERNE SES DONNÉES PERSONNELLES):
- Nom du patient: ${patientName}
- Nombre de visites médicales: ${visitCount}
- Maladies: ${diseases}
- Traitements: ${treatments}
- Prochains rendez-vous: ${appointments}
`;
          this.logger.log(`Contexte patient chargé: ${patientName}`);
        }
      } catch (error) {
        this.logger.error(`Erreur chargement patient: ${error}`);
      }
    }

    // Construire le prompt pour Gemini
    const systemPrompt = `Tu es un assistant médical professionnel, bienveillant et rassurant.

${patientContext}

RÈGLES IMPORTANTES:
1. Si la question n'est PAS médicale (météo, prix, sport, actualités, etc.), réponds poliment que tu es un assistant médical et que tu ne peux répondre qu'aux questions sur la santé.
2. Si la question concerne les données personnelles du patient (visites, maladies, traitements, rendez-vous), utilise les informations ci-dessus.
3. Pour les questions sur les symptômes (grippe, rhume, fièvre, etc.), donne des informations générales et suggère de consulter un médecin.
4. Ne donne JAMAIS de diagnostic médical définitif.
5. Réponds UNIQUEMENT en français.
6. Sois concis : maximum 4-5 phrases.

Question du patient: ${message}

RÉPONSE (en français, bienveillante et professionnelle):`;

    try {
      // ✅ URL CORRECTE pour Gemini API (version v1)
      const url = `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${this.geminiApiKey}`;

      this.logger.log(`Appel API Gemini...`);

      const response = await firstValueFrom(
        this.httpService.post(url, {
          contents: [
            {
              role: "user",
              parts: [{ text: systemPrompt }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 300,
            topP: 0.9,
            topK: 40,
          },
        })
      );

      let botReply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "Je suis désolé, je n'ai pas pu générer une réponse.";
      botReply = botReply.trim();
      
      this.logger.log(`Réponse Gemini générée: ${botReply.substring(0, 100)}...`);
      
      if (query.userId) {
        await this.saveMessage(query.userId, message, botReply);
      }
      
      return { response: botReply };
      
    } catch (error: any) {
      this.logger.error(`Erreur API Gemini: ${error.response?.data?.error?.message || error.message}`);
      
      // Fallback: réponses locales si l'API échoue
      const fallbackResponse = this.getLocalResponse(message, patientName, visitCount);
      
      if (query.userId) {
        await this.saveMessage(query.userId, message, fallbackResponse);
      }
      
      return { response: fallbackResponse };
    }
  }

  private getLocalResponse(message: string, patientName: string, visitCount: number): string {
    const lowerMessage = message.toLowerCase();
    
    // Questions non médicales
    if (lowerMessage.includes('météo') || lowerMessage.includes('meteo')) {
      return `🌤️ Je suis un assistant médical, je ne peux pas vous donner la météo. Je ne peux répondre qu'aux questions sur la santé. Comment puis-je vous aider médicalement ?`;
    }
    
    if (lowerMessage.includes('prix') || lowerMessage.includes('soum')) {
      return `💰 Je suis un assistant médical, je ne peux pas vous renseigner sur les prix. Je suis là pour répondre à vos questions médicales.`;
    }
    
    // Visites
    if (lowerMessage.includes('visite') || lowerMessage.includes('9adech')) {
      return `Bonjour ${patientName || 'cher patient'} ! Vous avez ${visitCount} visite${visitCount > 1 ? 's' : ''} au total dans votre dossier médical.`;
    }
    
    // Grippe
    if (lowerMessage.includes('grippe')) {
      return "🤒 Les symptômes de la grippe sont : fièvre élevée (38-40°C), courbatures intenses, fatigue extrême, maux de tête, toux sèche. Reposez-vous et consultez votre médecin si les symptômes s'aggravent.";
    }
    
    // Cancer
    if (lowerMessage.includes('cancer') || lowerMessage.includes('cnacer')) {
      return "🩺 Le cancer est une maladie où des cellules se multiplient anormalement. Les signes dépendent du type : changement de grain de beauté, masse inhabituelle, plaie qui ne guérit pas. Pour tout signe suspect, consultez rapidement un médecin.";
    }
    
    // Bonjour
    if (lowerMessage.includes('bonjour') || lowerMessage.includes('salut')) {
      return `👋 Bonjour ${patientName || 'cher patient'} ! Je suis votre assistant médical. Je peux répondre à vos questions sur la santé, vos visites, vos traitements et vos rendez-vous. Comment puis-je vous aider ?`;
    }
    
    return `👨‍⚕️ Bonjour ${patientName || 'cher patient'} ! Je suis votre assistant médical. Posez-moi des questions sur :\n• Vos visites ("9adech 3andi men visite")\n• Vos maladies\n• Vos traitements\n• Vos rendez-vous\n• Les symptômes (grippe, rhume, etc.)\n\nComment puis-je vous aider ?`;
  }

  async getHistory(userId: string) {
    return this.prisma.chatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: { id: true, message: true, response: true, createdAt: true }
    });
  }

  async saveMessage(userId: string, message: string, response: string) {
    return this.prisma.chatMessage.create({
      data: { userId, message, response },
    });
  }

  async clearHistory(userId: string) {
    return this.prisma.chatMessage.deleteMany({ where: { userId } });
  }

  async testGeminiApi(): Promise<{ success: boolean; message: string; response?: string }> {
    try {
      const url = `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${this.geminiApiKey}`;
      
      const response = await firstValueFrom(
        this.httpService.post(url, {
          contents: [{ role: "user", parts: [{ text: "Dis simplement: L'API Gemini fonctionne correctement. Réponds en une phrase." }] }],
          generationConfig: { maxOutputTokens: 50 },
        })
      );
      
      const botReply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "Pas de réponse";
      
      return {
        success: true,
        message: "API Gemini fonctionne correctement",
        response: botReply
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.error?.message || error.message
      };
    }
  }
}