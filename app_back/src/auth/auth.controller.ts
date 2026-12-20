import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';                  // ✅ import ajouté
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @ApiOperation({ summary: 'Créer un compte utilisateur' })
  @ApiResponse({ status: 201, description: 'Compte créé avec succès' })
  async signUp(@Body() dto: SignUpDto) {
    return this.authService.signUp(dto);
  }

  @Post('register')
  @ApiOperation({ summary: 'Créer un compte (alias de signup)' })
  @ApiResponse({ status: 201, description: 'Compte créé avec succès' })
  async register(@Body() dto: SignUpDto) {
    return this.authService.signUp(dto);
  }

  @Post('signin')
  @UseGuards(LocalAuthGuard)
  @ApiOperation({ summary: 'Se connecter' })
  @ApiResponse({ status: 200, description: 'Connexion réussie, retourne un token JWT' })
  @ApiResponse({ status: 401, description: 'Identifiants invalides' })
  async signIn(@Body() dto: SignInDto, @Request() req: any) {   // ✅ @Body ajouté pour Swagger
    // Le DTO n'est pas utilisé ici car LocalAuthGuard a déjà extrait les données,
    // mais il permet à Swagger de générer la documentation du corps de requête.
    return this.authService.signIn(req.user);
  }

  @Post('forgot-password')
  @ApiOperation({ summary: 'Demander un lien de réinitialisation de mot de passe' })
  @ApiResponse({ status: 201, description: 'Email envoyé si l\'adresse existe' })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Réinitialiser le mot de passe avec un token' })
  @ApiResponse({ status: 201, description: 'Mot de passe modifié avec succès' })
  @ApiResponse({ status: 400, description: 'Token invalide ou expiré' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.token, dto.newPassword);
  }
}