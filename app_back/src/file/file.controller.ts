import { Controller, Get, Param, Res, NotFoundException } from '@nestjs/common';
import type { Response } from 'express';
import { join } from 'path';
import { existsSync } from 'fs';

@Controller('files')
export class FileController {
  @Get('analysis/:filename')
  async getAnalysisFile(@Param('filename') filename: string, @Res() res: Response) {
    // Décoder le nom du fichier
    const decodedFilename = decodeURIComponent(filename);
    
    // ✅ Chercher dans le dossier uploads à la racine du projet
    const uploadsPath = join(process.cwd(), 'uploads');
    const filePath = join(uploadsPath, decodedFilename);
    
    console.log(`🔍 Looking for file: ${filePath}`);
    
    if (existsSync(filePath)) {
      return res.sendFile(filePath);
    }
    
    // Si pas trouvé, chercher dans un sous-dossier analyses
    const analysesPath = join(uploadsPath, 'analyses', decodedFilename);
    if (existsSync(analysesPath)) {
      console.log(`✅ Found in analyses subfolder: ${analysesPath}`);
      return res.sendFile(analysesPath);
    }
    
    throw new NotFoundException(`File not found: ${decodedFilename}`);
  }
}