interface PasswordStrength {
  score: number;
  strength: 'Низкая' | 'Слабая' | 'Средняя' | 'Надёжная';
  color: string;
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, strength: 'Низкая', color: 'bg-info' };

  let score = 0;
  if (password.length >= 8) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) score++;

  if (score <= 2) return { score, strength: 'Слабая', color: 'bg-danger' };
  if (score <= 4) return { score, strength: 'Средняя', color: 'bg-warning' };
  return { score, strength: 'Надёжная', color: 'bg-success' };
}
