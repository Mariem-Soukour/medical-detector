// src/lib/validators.ts
export const validateStrongPassword = (password: string): string | null => {
  if (password.length < 8) {
    return "Le mot de passe doit contenir au moins 8 caractères";
  }
  if (!/^[A-Z]/.test(password)) {
    return "Le mot de passe doit commencer par une lettre majuscule (A-Z)";
  }
  if (!/[a-z]/.test(password)) {
    return "Le mot de passe doit contenir au moins une lettre minuscule (a-z)";
  }
  if (!/[0-9]/.test(password)) {
    return "Le mot de passe doit contenir au moins un chiffre";
  }
  if (!/[@*?!#$%&]/.test(password)) {
    return "Le mot de passe doit contenir au moins un symbole parmi @ * ? ! # $ % &";
  }
  return null;
};