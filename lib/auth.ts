// Local dev: returns a mock user ID
// Production: use Clerk auth
export async function getAuthUserId(): Promise<string> {
  // For local development without Clerk
  return 'local-dev-user';
}
