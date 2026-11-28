import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }
    return NextResponse.json(user);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Auth resolution failed' }, { status: 500 });
  }
}
