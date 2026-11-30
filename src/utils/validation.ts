// Client-side validation runs before any network call. Firestore Security Rules
// repeat the important checks on the server so they cannot be bypassed.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();
export const isValidEmail = (email: string) => EMAIL_RE.test(email.trim());

export const MAX_NAME_LENGTH = 80;

export function validateRegistration(f: { displayName: string; email: string; password: string; confirm: string }): string | null {
  if (!f.displayName.trim() || !f.email.trim() || !f.password || !f.confirm) return 'Complete all registration fields.';
  if (!isValidEmail(f.email)) return 'Enter a valid email address.';
  if (f.password.length < 6) return 'Password must be at least 6 characters.';
  if (f.password !== f.confirm) return 'Passwords do not match.';
  return null;
}

export function validateSignIn(email: string, password: string): string | null {
  if (!email.trim() || !password) return 'Enter your email and password.';
  if (!isValidEmail(email)) return 'Enter a valid email address.';
  return null;
}

export function validateName(name: string, label: string): string | null {
  const t = name.trim();
  if (!t) return `Enter a ${label}.`;
  if (t.length > MAX_NAME_LENGTH) return `${label[0].toUpperCase()}${label.slice(1)} must be ${MAX_NAME_LENGTH} characters or fewer.`;
  return null;
}
