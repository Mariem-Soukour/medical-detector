import { Injectable } from '@nestjs/common';

@Injectable()
export class MedicalKnowledgeBaseService {
  private knowledgeBase: Map<string, string> = new Map();

  constructor() {
    this.initKnowledgeBase();
  }

  private initKnowledgeBase() {
    // Symptômes courants
    this.knowledgeBase.set('fièvre', 'La fièvre est une augmentation de la température corporelle. Consultez un médecin si elle dépasse 38.5°C ou persiste plus de 3 jours.');
    this.knowledgeBase.set('toux', 'La toux peut être sèche ou grasse. Buvez beaucoup d\'eau et reposez-vous. Consultez si elle persiste plus d\'une semaine.');
    this.knowledgeBase.set('mal de tête', 'Les maux de tête peuvent être dus au stress, à la fatigue ou à la déshydratation. Reposez-vous dans le calme.');
    this.knowledgeBase.set('douleur', 'Les douleurs peuvent avoir diverses causes. Si la douleur est sévère ou persistante, consultez un médecin.');
    
    // Maladies courantes
    this.knowledgeBase.set('diabète', 'Le diabète est une maladie chronique caractérisée par un taux de sucre élevé dans le sang. Le traitement comprend régime alimentaire, exercice et médicaments.');
    this.knowledgeBase.set('hypertension', 'L\'hypertension artérielle est une pression élevée dans les artères. Elle se traite par régime alimentaire, exercice et médicaments.');
    this.knowledgeBase.set('asthme', 'L\'asthme est une maladie respiratoire chronique. Les symptômes incluent essoufflement, sifflements et toux.');
    
    // Médicaments
    this.knowledgeBase.set('paracétamol', 'Le paracétamol est un antalgique et antipyrétique. Dose adulte : 500mg à 1000mg, 3-4 fois par jour, sans dépasser 3000mg/24h.');
    this.knowledgeBase.set('ibuprofène', 'L\'ibuprofène est un anti-inflammatoire. Dose adulte : 200mg à 400mg, 3-4 fois par jour, à prendre pendant les repas.');
    
    // Conseils généraux
    this.knowledgeBase.set('grippe', 'La grippe est une infection virale. Repos, hydratation, paracétamol pour la fièvre. Consultez si symptômes sévères.');
    this.knowledgeBase.set('rhume', 'Le rhume est bénin. Symptômes : nez qui coule, éternuements. Repos et hydratation.');
    this.knowledgeBase.set('alimentation', 'Une alimentation équilibrée comprend fruits, légumes, protéines et glucides complexes. Évitez excès de sucre et de sel.');
  }

  getAnswer(question: string): string | null {
    const lowerQuestion = question.toLowerCase();
    for (const [key, value] of this.knowledgeBase) {
      if (lowerQuestion.includes(key)) {
        return value;
      }
    }
    return null;
  }
}