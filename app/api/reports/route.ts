import { NextRequest, NextResponse } from 'next/server';
import { generateProjectReport } from '@/lib/services/reportService';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const report = await generateProjectReport();
    return NextResponse.json(report);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to generate project report' }, { status: 500 });
  }
}
