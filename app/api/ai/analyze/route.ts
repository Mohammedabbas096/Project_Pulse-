import { NextRequest, NextResponse } from 'next/server';
import { analyzeProjectRisks } from '@/lib/services/aiService';
import { getAuthUser } from '@/lib/auth';
import { checkAIRateLimit } from '@/lib/rateLimit';
import { isValidId, safeErrorResponse } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rateCheck = checkAIRateLimit(user.id);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: rateCheck.reason || 'Rate limit exceeded. Please try again shortly.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateCheck.retryAfterSeconds || 60),
          },
        }
      );
    }

    const body = await req.json();
    if (!isValidId(body.projectId)) {
      return NextResponse.json({ error: 'Valid projectId is required for AI risk analysis' }, { status: 400 });
    }

    const result = await analyzeProjectRisks(body.projectId, user.id);
    return NextResponse.json(result);
  } catch (err: any) {
    if (err?.message === 'PROJECT_NOT_FOUND') {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    return safeErrorResponse(err, 'POST_AI_ANALYZE');
  }
}
