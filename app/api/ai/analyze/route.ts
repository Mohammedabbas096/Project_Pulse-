import { NextRequest, NextResponse } from 'next/server';
import { analyzeProjectRisks } from '@/lib/services/aiService';
import { getAuthUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    if (!body.projectId) {
      return NextResponse.json({ error: 'projectId is required for AI risk analysis' }, { status: 400 });
    }

    const result = await analyzeProjectRisks(body.projectId);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'AI risk analysis failed' }, { status: 500 });
  }
}
