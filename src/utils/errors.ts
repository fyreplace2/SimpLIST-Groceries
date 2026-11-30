// Global error strategy: every Firebase error passes through friendlyError()
// so the UI never shows raw technical codes (SRS 3.1.2, 3.2.2, 4.2.2).
const MESSAGES: Record<string, string> = {
  // Authentication
  'auth/email-already-in-use': 'An account with this email already exists. Try signing in instead.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/password-does-not-meet-requirements': 'Password does not meet the password requirements.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/wrong-password': 'Email or password is incorrect.',
  'auth/user-not-found': 'Email or password is incorrect.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'No internet connection. Check your connection and try again.',
  // Project setup problems (shown to the developer during setup)
  'auth/operation-not-allowed': 'Email/password sign-in is not enabled for this Firebase project.',
  'auth/configuration-not-found': 'Firebase Authentication is not set up for this project yet.',
  'auth/invalid-api-key': 'The Firebase API key in the app is not valid.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'The Firebase API key in the app is not valid.',
  // Firestore
  'permission-denied': 'You do not have permission to do that.',
  unavailable: 'The service is unreachable right now. Your change was not saved — please try again.',
  'deadline-exceeded': 'The request took too long. Your change may not have been saved — please try again.',
  'not-found': 'That list or item no longer exists.',
};

export class AppError extends Error {}

export function friendlyError(err: unknown): string {
  if (err instanceof AppError) return err.message;
  const code = (err as { code?: string } | null)?.code;
  if (code && MESSAGES[code]) return MESSAGES[code];
  // Unknown errors still get a plain-language message; the short code helps support/debugging.
  return code ? `Something went wrong. Please try again. (${code})` : 'Something went wrong. Please try again.';
}
