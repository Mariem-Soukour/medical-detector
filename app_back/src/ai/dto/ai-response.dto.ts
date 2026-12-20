export class AiAnalysisResponseDto {
  id: string;
  patientId: string;
  doctorId: string;
  imageUrl: string;

  isDiabetic: boolean;
  severity: number; // %
  confidence: number;

  createdAt: Date;
}