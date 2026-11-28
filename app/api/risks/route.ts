import { NextRequest, NextResponse } from 'next/server';
import { getRisks, createRisk } from '@/lib/services/riskService';
import { getProjectById } from '@/lib/services/projectService';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId') || undefined;
    const category = searchParams.get('category') || undefined;
    const status = searchParams.get('status') || undefined;
    const minSeverity = searchParams.get('minSeverity') ? Number(searchParams.get('minSeverity')) : undefined;

    const risks = await getRisks({ projectId, category, status, minSeverity });
    return NextResponse.json(risks);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch risks' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const body = await req.json();
    if (!body.title || !body.projectId || !body.category || body.probability === undefined || body.impact === undefined) {
      return NextResponse.json({ error: 'Risk title, projectId, category, probability, and impact are required' }, { status: 400 });
    }

    const project = await getProjectById(body.projectId);
    if (!project) {
      return NextResponse.json({ error: 'Target project not found' }, { status: 404 });
    }

    // Server-side Authorization Check
    if (project.ownerId && user.id && project.ownerId !== user.id && !user.isDevUser) {
      return NextResponse.json({ error: 'Forbidden: You are not authorized to log risks for this project.' }, { status: 403 });
    }

    const newRisk = await createRisk({
      projectId: body.projectId,
      title: body.title.trim(),
      description: body.description || '',
      category: body.category,
      probability: body.probability,
      impact: body.impact,
      owner: body.owner || user.name,
      status: body.status || 'Open',
      mitigationStrategy: body.mitigationStrategy || '',
      contingencyPlan: body.contingencyPlan || '',
      taskId: body.taskId || undefined,
      milestoneId: body.milestoneId || undefined,
    });

    return NextResponse.json(newRisk, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create risk record' }, { status: 500 });
  }
}
