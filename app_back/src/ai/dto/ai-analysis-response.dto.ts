export class AiAnalysisResponseDto {
  id: string;
  patientId: string;
  doctorId: string;
  imageUrl: string;
  result: string;
  confidence?: number;
  createdAt: Date;
}