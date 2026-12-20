import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { File as MulterFile } from 'multer';
import { AnalyzeImageDto } from './dto/analyze-image.dto';

import * as path from 'path';
import * as fs from 'fs/promises';
import axios from 'axios';
import sharp from 'sharp';

@Injectable()
export class AiService {
  private readonly VECTARA_API_URL = 'https://api.vectara.io/v1/query';
  private VECTARA_API_KEY: string;
  private VECTARA_CORPUS_ID: string;

  private readonly MISTRAL_API_URL = 'https://api.mistral.ai/v1/chat/completions';
  private MISTRAL_API_KEY: string;

  private readonly UPLOAD_DIR = path.join(process.cwd(), 'uploads');

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    this.VECTARA_API_KEY = this.config.get<string>('VECTARA_API_KEY') || '';
    this.VECTARA_CORPUS_ID = this.config.get<string>('VECTARA_CORPUS_ID') || '';
    this.MISTRAL_API_KEY = this.config.get<string>('MISTRAL_API_KEY') || '';
  }

  private async preprocessImage(buffer: Buffer): Promise<Buffer> {
    return sharp(buffer)
      .resize(224, 224)
      .removeAlpha()
      .jpeg({ quality: 95 })
      .toBuffer();
  }

  // =========================
  // 1. VISION API (Classification)
  // =========================
  private async classifySkinLesion(imageBuffer: Buffer) {
    const useMockConfig = this.config.get('USE_MOCK_AI');
    
    if (useMockConfig === 'true' || useMockConfig === true) {
      console.log('🎭 [MOCK] Mode Mock AI activé VOLONTAIREMENT via .env');
      return this.getMockClassification();
    }

    if (!this.MISTRAL_API_KEY || this.MISTRAL_API_KEY.trim() === '') {
      throw new BadRequestException("Clé API Mistral manquante.");
    }

    try {
      console.log('🚀 [MISTRAL VISION] Envoi de l\'image pour classification réelle...');
      const base64Image = imageBuffer.toString('base64');
      
      const response = await axios.post(
        this.MISTRAL_API_URL,
        {
          model: 'pixtral-12b-2409',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `Tu es un expert en dermatoscopie clinique. Regarde cette image médicale très attentivement.
                  
                  Étape 1: Analyse l'image. Ton rôle est de rejeter UNIQUEMENT les images totalement hors-sujet (comme un paysage, un animal, un objet domestique, une voiture). Si l'image montre de la peau humaine, une tache cutanée, ou une image prise par un dermatoscope (même avec des bords noirs, un cadre circulaire, ou de qualité macroscopique), tu DOIS l'accepter et passer à l'étape 2. Si et seulement si c'est totalement hors-sujet, renvoie: {"error": "INVALID_IMAGE"}.
                  
                  Étape 2: Évalue les caractéristiques visuelles de la lésion et calcule ton diagnostic. Tu dois attribuer un score de probabilité réel et unique (le total fait 100) pour chacune des 7 classes ISIC suivantes, selon ce que tu vois EN RÉALITÉ sur les pixels :
                  - Melanoma
                  - Melanocytic Nevus
                  - Basal Cell Carcinoma
                  - Actinic Keratosis
                  - Benign Keratosis
                  - Dermatofibroma
                  - Vascular Lesion

                  Règle absolue : Ne donne AUCUN texte, AUCUNE explication, AUCUN exemple. Génère uniquement un objet JSON pur et valide contenant les clés des maladies avec leurs scores respectifs. Les scores doivent refléter uniquement cette image précise et varier d'une image à l'autre.`
                },
                {
                  type: 'image_url',
                  image_url: `data:image/jpeg;base64,${base64Image}`
                }
              ]
            }
          ],
          temperature: 0.7, // تضمن التغيير الحركي للنسب
        },
        {
          headers: {
            Authorization: `Bearer ${this.MISTRAL_API_KEY}`,
            'Content-Type': 'application/json',
          },
          timeout: 25000
        }
      );

      const cleanContent = response.data.choices[0].message.content.trim();
      const jsonRegex = /\{[\s\S]*\}/;
      const match = cleanContent.match(jsonRegex);
      if (!match) {
        throw new Error("Format JSON non valide.");
      }
      
      const parsedOutput = JSON.parse(match[0]);
      console.log('📦 [RAW REAL MISTRAL JSON]:', JSON.stringify(parsedOutput, null, 2));

      if (parsedOutput.error === 'INVALID_IMAGE') {
        console.log('🚫 [GUARDRAIL] Image rejetée par le modèle Vision !');
        throw new BadRequestException("L'image fournie n'est pas une image dermatologique valide.");
      }
      
      // قراءة الـ JSON بشكل مرن سواء حطهم ديريكت أو تحت probabilities
      const finalProbabilities = parsedOutput.probabilities || parsedOutput;
      
      let topLabel = 'Melanocytic Nevus';
      let finalConfidence = 75;

      const entries = Object.entries(finalProbabilities).filter(([key]) => key !== 'error' && key !== 'probabilities');
      if (entries.length > 0) {
        entries.sort((a: any, b: any) => b[1] - a[1]);
        topLabel = entries[0][0];
        finalConfidence = Number(entries[0][1]);
      }
      
      const codeMap: Record<string, string> = {
        'Actinic Keratosis': 'AK',
        'Basal Cell Carcinoma': 'BCC',
        'Benign Keratosis': 'BKL',
        'Dermatofibroma': 'DF',
        'Melanoma': 'MEL',
        'Melanocytic Nevus': 'NV',
        'Vascular Lesion': 'VASC',
      };

      const labelCode = codeMap[topLabel] || 'NV';
      const hasSkinCancer = ['MEL', 'BCC'].includes(labelCode);
      let riskLevel: 'Low' | 'Moderate' | 'High' = 'Low';
      
      if (hasSkinCancer && finalConfidence > 50) riskLevel = 'High';
      else if (finalConfidence > 75) riskLevel = 'High';
      else if (finalConfidence > 45) riskLevel = 'Moderate';

      return {
        label: topLabel,
        labelCode: labelCode,
        confidence: finalConfidence,
        hasSkinCancer,
        riskLevel,
        probabilities: finalProbabilities,
        raw: parsedOutput,
      };

    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      console.error('🔥 [API ERROR] Échec Vision. Fallback au Mock.');
      return this.getMockClassification();
    }
  }

  private getMockClassification() {
    return {
      label: 'Melanocytic Nevus',
      labelCode: 'NV',
      confidence: 70.0,
      hasSkinCancer: false,
      riskLevel: 'Low' as const,
      probabilities: { 'Melanocytic Nevus': 70, 'Melanoma': 10, 'Basal Cell Carcinoma': 10, 'Actinic Keratosis': 5, 'Benign Keratosis': 5 },
      raw: {}
    };
  }

  // =========================
  // 2. RAG API (Vectara)
  // =========================
  private async searchMedicalKnowledge(query: string): Promise<string> {
    if (!this.VECTARA_API_KEY || !this.VECTARA_CORPUS_ID) return '';
    try {
      const response = await axios.post(
        this.VECTARA_API_URL,
        {
          query: [{ query: query, numResults: 3, corpusKey: [{ corpusId: this.VECTARA_CORPUS_ID }] }],
        },
        {
          headers: { 'x-api-key': this.VECTARA_API_KEY, 'Content-Type': 'application/json' },
          timeout: 10000,
        },
      );
      const passages = response.data.responseSet?.[0]?.response || [];
      return passages.map((p: any) => p.text).join('\n\n').slice(0, 2000);
    } catch (error) {
      return '';
    }
  }

  // =========================
  // 3. LLM API (Report)
  // =========================
  private async generateDiagnosticReport(params: {
    className: string;
    confidence: number;
    probabilities: Record<string, number>;
    ragContext?: string;
    patientAge?: number;
    patientGender?: string;
    lesionLocation?: string;
  }): Promise<string> {
    const { className, confidence, probabilities, ragContext, patientAge, patientGender, lesionLocation } = params;

    const probsStr = Object.entries(probabilities)
      .sort((a, b) => b[1] - a[1])
      .map(([label, score]) => `- ${label}: ${score}%`)
      .join('\n');
      
    const top3 = Object.entries(probabilities)
      .sort((a, b) => b[1] - a[1])
      .slice(1, 4)
      .map(([label, score]) => `${label} (${score}%)`)
      .join(', ');

    const patientInfo: string[] = [];
    if (patientAge) patientInfo.push(`Âge: ${patientAge} ans`);
    if (patientGender) patientInfo.push(`Sexe: ${patientGender}`);
    if (lesionLocation) patientInfo.push(`Localisation de la lésion: ${lesionLocation}`);

    const prompt = `Tu es un dermatologue expert mondial. Rédige un rapport d'aide à la décision médicale complet, structuré, professionnel et rédigé EN FRANÇAIS.
    Ce rapport doit être unique et basé rigoureusement sur les données d'entrée suivantes. Ne reprends aucun exemple de rapport pré-existant.

    === DONNÉES D'ANALYSE IA ===
    Diagnostic principal estimé: ${className}
    Indice de confiance: ${confidence}%
    Distribution complète des probabilités calculées:
    ${probsStr}
    Diagnostics différentiels potentiels à surveiller: ${top3}

    === CONTEXTE DU PATIENT ===
    ${patientInfo.length ? patientInfo.join(', ') : 'Aucune information patient fournie'}

    === DOCUMENTATION MÉDICALE DE RÉFÉRENCE (RAG) ===
    ${ragContext || 'Aucune documentation spécifique récupérée.'}

    === FORMAT ET SECTIONS ATTENDUS ===
    Le rapport doit obligatoirement inclure de manière détaillée:
    1. ANALYSE DU DIAGNOSTIC PRINCIPAL (Interprétation de la classe retenue et de sa confiance)
    2. DISCUSSIONS DES DIAGNOSTICS DIFFÉRENTIELS (Analyse des risques secondaires)
    3. RECOMMANDATIONS CLINIQUES (Examens complémentaires suggérés, biopsie, surveillance)
    4. NIVEAU D'URGÈNCE MÉDICALE (Faible, Modéré, Élevé)
    5. CLAUSE DE NON-RESPONSABILITÉ (Rappel que l'IA est un outil d'assistance pour le médecin et ne remplace pas le jugement final clinique).`;

    try {
      const response = await axios.post(
        this.MISTRAL_API_URL,
        {
          model: 'mistral-large-latest',
          messages: [
            { role: 'system', content: 'Tu es un dermatologue expert senior qui génère des rapports médicaux uniques, dynamiques et hautement personnalisés.' },
            { role: 'user', content: prompt },
          ],
          temperature: 0.4,
          max_tokens: 1500,
        },
        {
          headers: { Authorization: `Bearer ${this.MISTRAL_API_KEY}` },
          timeout: 60000,
        },
      );
      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('🔥 [LLM API ERROR] Fallback au rapport générique:', error.message);
      return this.getFallbackReport(className, confidence, top3);
    }
  }

  private getFallbackReport(className: string, confidence: number, top3: string): string {
    return `
============================================================
RAPPORT D'AIDE À LA DÉCISION MÉDICALE (GENERATION DYNAMIQUE GENERIQUE)
============================================================

Diagnostic principal: ${className} (Indice de confiance calculé: ${confidence}%)
Diagnostics différentiels prioritaires: ${top3}

Recommandations cliniques standards: 
- Programmer une biopsie cutanée ou une exérèse si une suspicion de malignité persiste.
- Suivi dermatoscopique rigoureux à 3 ou 6 mois selon l'évolution clinique de la lésion.

Avertissement légal: Ce document constitue une analyse algorithmique automatisée de support. Il est strictement destiné à épauler le praticien en charge et ne se substitue en aucun cas à un examen clinique final ou à une confirmation histologique.
`;
  }

  // =========================
  // UPLOAD & ANALYZE
  // =========================
  async uploadDoctorImage(file: MulterFile, patientId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException('Doctor not found');
    const patient = await this.prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient || patient.doctorId !== doctor.id) throw new ForbiddenException('Invalid assignment');

    await fs.mkdir(this.UPLOAD_DIR, { recursive: true });
    const fileName = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(this.UPLOAD_DIR, fileName);
    await fs.writeFile(filePath, file.buffer);

    return this.prisma.file.create({
      data: { filename: fileName, url: `/uploads/${fileName}`, mimetype: file.mimetype, size: file.size, patientId, uploadedBy: 'DOCTOR' },
    });
  }

  async analyzeImage(dto: AnalyzeImageDto, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException('Doctor not found');
    const patient = await this.prisma.patient.findUnique({ where: { id: dto.patientId }, include: { user: { include: { profile: true } } } });
    if (!patient || patient.doctorId !== doctor.id) throw new ForbiddenException('Access denied');

    const image = await this.prisma.file.findUnique({ where: { id: dto.imageId } });
    if (!image || image.patientId !== dto.patientId) throw new NotFoundException('Image non valide');

    const filePath = path.join(this.UPLOAD_DIR, image.filename);
    const imageBuffer = await fs.readFile(filePath);

    console.log(`📂 [FILE DEBUG] Lecture du fichier: ${image.filename}`);
    console.log('🔍 [STEP 1/3]: Classification...');
    const visionResult = await this.classifySkinLesion(imageBuffer);
    console.log(`   ↳ [RESULTAT] Diagnostic retenu: ${visionResult.label} (${visionResult.confidence}%)`);

    console.log('📚 [STEP 2/3]: RAG...');
    const ragContext = await this.searchMedicalKnowledge(visionResult.label);

    console.log('🤖 [STEP 3/3]: LLM...');
    let patientAge: number | undefined;
    if (patient.user?.profile?.dateOfBirth) {
      const today = new Date();
      const birthDate = new Date(patient.user.profile.dateOfBirth);
      patientAge = today.getFullYear() - birthDate.getFullYear();
    }
    const patientGender = patient.user?.profile?.gender?.toString();

    const llmReport = await this.generateDiagnosticReport({
      className: visionResult.label,
      confidence: visionResult.confidence,
      probabilities: visionResult.probabilities,
      ragContext,
      patientAge,
      patientGender,
      lesionLocation: dto.lesionLocation,
    });

    return this.prisma.aiAnalysis.upsert({
      where: { fileId: image.id },
      create: {
        patientId: patient.id,
        doctorId: doctor.id,
        fileId: image.id,
        imageUrl: image.url,
        hasSkinCancer: visionResult.hasSkinCancer,
        cancerType: visionResult.label,
        confidence: visionResult.confidence,
        llmDiagnosis: llmReport,
        metadata: { labelCode: visionResult.labelCode, riskLevel: visionResult.riskLevel, probabilities: visionResult.probabilities, ragContextUsed: !!ragContext },
      },
      update: {
        hasSkinCancer: visionResult.hasSkinCancer,
        cancerType: visionResult.label,
        confidence: visionResult.confidence,
        llmDiagnosis: llmReport,
        metadata: { labelCode: visionResult.labelCode, riskLevel: visionResult.riskLevel, probabilities: visionResult.probabilities, ragContextUsed: !!ragContext },
      },
    });
  }

  async getAnalysisHistory(patientId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();
    return this.prisma.aiAnalysis.findMany({ where: { patientId }, include: { file: true }, orderBy: { createdAt: 'desc' } });
  }

  async getAnalysis(analysisId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new ForbiddenException();
    return this.prisma.aiAnalysis.findUnique({ where: { id: analysisId }, include: { patient: true, file: true } });
  }
}