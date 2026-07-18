export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

// Aligné sur la règle du backend : 8 caractères minimum + au moins 1 chiffre.
export function isValidPassword(value: string): boolean {
  return value.length >= 8 && /\d/.test(value);
}

// Même regex que le backend (PHONE_REGEX dans auth.controller.js).
export function isValidPhone(value: string): boolean {
  return /^[+]?[\d\s().-]{8,15}$/.test(value.trim()) && value.replace(/\D/g, "").length >= 8;
}
