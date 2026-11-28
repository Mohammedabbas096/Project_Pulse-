import { NextRequest, NextResponse } from 'next/server';
import { generateProjectReport } from '@/lib/services/reportService';
import { getAuthUser } from '@/lib/auth';
import { safeErrorResponse } from '@/lib/validation';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const report = await generateProjectReport(user.id);
    return NextResponse.json(report);
  } catch (err) {
    return safeErrorResponse(err, 'GET_REPORTS');
  }
}
