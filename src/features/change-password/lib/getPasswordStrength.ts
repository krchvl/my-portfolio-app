import type { Dictionary } from '@/shared/lib/localization';

interface PasswordStrength {
  score: number;
  strength: string;
  color: string;
}

export function getPasswordStrength(password: string, t: Dictionary): PasswordStrength {
  if (!password)
    return {
      score: 0,
      strength: t?.settings?.security?.changePassword?.strength?.lowest ?? 'Низкая',
      color: 'bg-info',
    };

  let score = 0;
  if (password.length >= 8) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) score++;

  if (score <= 2)
    return {
      score,
      strength: t?.settings?.security?.changePassword?.strength?.low ?? 'Слабая',
      color: 'bg-danger',
    };
  if (score <= 4)
    return {
      score,
      strength: t?.settings?.security?.changePassword?.strength?.medium ?? 'Средняя',
      color: 'bg-warning',
    };
  return {
    score,
    strength: t?.settings?.security?.changePassword?.strength?.high ?? 'Высокая',
    color: 'bg-success',
  };
}
