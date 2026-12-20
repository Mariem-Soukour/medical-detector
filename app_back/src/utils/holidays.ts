// Jours fériés tunisiens (dates fixes + exemples variables)
export function isTunisianHoliday(date: Date): boolean {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-indexed
  const day = date.getDate();

  // Jours fixes
  const fixedHolidays: [number, number][] = [
    [0, 1],   // 1er janvier
    [2, 20],  // 20 mars (Indépendance)
    [3, 9],   // 9 avril (Martyrs)
    [4, 1],   // 1er mai (Travail)
    [6, 25],  // 25 juillet (République)
    [7, 13],  // 13 août (Femme)
    [9, 15],  // 15 octobre (Évacuation)
  ];

  for (const [m, d] of fixedHolidays) {
    if (month === m && day === d) return true;
  }

  // Jours variables (islamiques) – à mettre à jour chaque année
  if (year === 2025) {
    if (month === 2 && day === 31) return true; // Aïd el-Fitr
    if (month === 5 && day === 7) return true;  // Aïd el-Adha
    if (month === 8 && day === 4) return true;  // Mouled
    if (month === 6 && day === 1) return true;  // Nouvel an hijri
  } else if (year === 2026) {
    // À compléter selon calendrier officiel 2026
    if (month === 2 && day === 20) return true;
    if (month === 5 && day === 27) return true;
  }

  return false;
}

export function isValidWorkingDay(date: Date): boolean {
  const dayOfWeek = date.getDay();
  return dayOfWeek !== 0; // dimanche fermé
}

export function isValidWorkingHour(date: Date): boolean {
  const dayOfWeek = date.getDay();
  const hours = date.getHours();
  const minutes = date.getMinutes();

  if (dayOfWeek === 6) { // Samedi : 9h00 - 13h00
    if (hours < 9 || hours > 13) return false;
    if (hours === 13 && minutes > 0) return false;
    return true;
  } else if (dayOfWeek >= 1 && dayOfWeek <= 5) { // Lundi - Vendredi : 8h00 - 18h00
    if (hours < 8 || hours > 18) return false;
    if (hours === 18 && minutes > 0) return false;
    return true;
  }
  return false; // Dimanche
}

export function isValidAppointmentDate(date: Date): { valid: boolean; message?: string } {
  if (isTunisianHoliday(date)) {
    return { valid: false, message: "Les rendez-vous ne sont pas disponibles les jours fériés." };
  }
  if (!isValidWorkingDay(date)) {
    return { valid: false, message: "Le cabinet est fermé le dimanche." };
  }
  if (!isValidWorkingHour(date)) {
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 6) {
      return { valid: false, message: "Le samedi, les rendez-vous sont uniquement de 9h00 à 13h00." };
    } else {
      return { valid: false, message: "Les rendez-vous sont uniquement de 8h00 à 18h00 du lundi au vendredi." };
    }
  }
  return { valid: true };
}