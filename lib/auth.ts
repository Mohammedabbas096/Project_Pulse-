export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: string;
  institution: string;
  avatarUrl?: string;
  isDevUser: boolean;
}

export const DEV_USERS: UserSession[] = [
  {
    id: 'user_ghouse_mohiuddin',
    name: 'Ghouse Mohiuddin Mohammed',
    email: 'gmohammed@student.govst.edu',
    role: 'Lead Project Manager & Developer',
    institution: 'Governors State University — CPSC 8820',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    isDevUser: true,
  },
  {
    id: 'user_muzammil_hussaini',
    name: 'Muzammil Ullah Hussaini Syed',
    email: 'mhussaini@student.govst.edu',
    role: 'Risk Analytics Architect & Engineer',
    institution: 'Governors State University — CPSC 8820',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    isDevUser: true,
  },
];

export async function getCurrentUser(): Promise<UserSession | null> {
  const isProduction = process.env.NODE_ENV === 'production';
  const allowDevAuth = process.env.ALLOW_DEV_AUTH === 'true';
  const hasClerkKeys = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.CLERK_SECRET_KEY
  );

  // 1. Try Clerk authentication if keys are available
  if (hasClerkKeys) {
    try {
      const { currentUser } = await import('@clerk/nextjs/server');
      const user = await currentUser();
      if (user) {
        return {
          id: user.id,
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Project Lead',
          email: user.emailAddresses[0]?.emailAddress || 'user@projectpulse.ai',
          role: 'Project Manager',
          institution: 'Governors State University',
          avatarUrl: user.imageUrl,
          isDevUser: false,
        };
      }
    } catch (err) {
      console.warn('Clerk auth resolution error:', err);
    }
  }

  // 2. Strict Production Guard: In production, return null if unauthenticated (Do NOT bypass auth with dev user!)
  if (isProduction && !allowDevAuth) {
    return null;
  }

  // 3. Local Development Fallback: Return active Dev Session only during non-production local dev
  return DEV_USERS[0];
}

export const getAuthUser = getCurrentUser;

export async function requireAuthUser(): Promise<UserSession> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}
