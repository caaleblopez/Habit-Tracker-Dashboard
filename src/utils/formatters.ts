/** Formats a 0-100 number as a percentage string with a fixed 1-decimal precision. */
export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

/** Pluralizes "day" based on count — used throughout the stats panel. */
export function formatDayCount(count: number): string {
  return `${count} ${count === 1 ? 'day' : 'days'}`;
}

/** Turns a Firebase Auth error code into a friendly, actionable message. */
export function formatAuthError(error: unknown): string {
  const code = extractFirebaseErrorCode(error);

  switch (code) {
    case 'auth/email-already-in-use':
      return 'That email is already registered. Try logging in instead.';
    case 'auth/invalid-email':
      return 'That email address looks invalid.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

function extractFirebaseErrorCode(error: unknown): string | null {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return null;
  }

  const { code } = error;
  return typeof code === 'string' ? code : null;
}
