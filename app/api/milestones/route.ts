import { NextRequest, NextResponse } from 'next/server';
import { getMilestones, createMilestone } from '@/lib/services/milestoneService';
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

    const milestones = await getMilestones({ projectId });
    return NextResponse.json(milestones);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch milestones' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const body = await req.json();
    if (!body.title || !body.projectId || !body.targetDate) {
      return NextResponse.json({ error: 'Milestone title, targetDate, and projectId are required' }, { status: 400 });
    }

    const project = await getProjectById(body.projectId);
    if (!project) {
      return NextResponse.json({ error: 'Target project not found' }, { status: 404 });
    }

    // Server-side Authorization Check
    if (project.ownerId && user.id && project.ownerId !== user.id && !user.isDevUser) {
      return NextResponse.json({ error: 'Forbidden: You are not authorized to add milestones to this project.' }, { status: 403 });
    }

    const newMilestone = await createMilestone({
      projectId: body.projectId,
      title: body.title.trim(),
      description: body.description || '',
      targetDate: new Date(body.targetDate),
      status: body.status || 'Upcoming',
    });

    return NextResponse.json(newMilestone, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create milestone' }, { status: 500 });
  }
}
